#!/usr/bin/env node
/**
 * A4 Series Reconciliation Migration
 * Updates products.series_id for 179 high-confidence candidates.
 * 
 * Usage:
 *   node scripts/migrations/20260611_apply_series_reconciliation_a4.mjs --dry-run
 *   node scripts/migrations/20260611_apply_series_reconciliation_a4.mjs --apply
 */

import { readFileSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import Database from 'better-sqlite3';

const __dirname = dirname(fileURLToPath(import.meta.url));
const WORKSPACE = resolve(__dirname, '../../');
const DB_PATH = resolve(WORKSPACE, 'data/electro.db');
const CANDIDATES_PATH = resolve(WORKSPACE, 'reports/OHMX_TAXONOMY_MENU_A4_FINAL_APPLY_CANDIDATES.json');
const BACKUP_INFO_PATH = resolve(WORKSPACE, 'reports/OHMX_TAXONOMY_MENU_A4_BACKUP_INFO.json');

const args = process.argv.slice(2);
const isDryRun = args.includes('--dry-run') || !args.includes('--apply');
const isApply = args.includes('--apply');

console.log(`=== A4 Series Reconciliation Migration ===`);
console.log(`Mode: ${isApply ? 'APPLY' : 'DRY-RUN'}`);
console.log(`DB: ${DB_PATH}`);
console.log(`Candidates: ${CANDIDATES_PATH}`);

// Load candidates
const candidates = JSON.parse(readFileSync(CANDIDATES_PATH, 'utf-8'));
console.log(`Candidates loaded: ${candidates.length}`);

// Open DB
const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Pre-flight checks
console.log('\n--- Pre-flight ---');
const integrity = db.pragma('integrity_check');
console.log(`Integrity: ${integrity[0].integrity_check}`);

const counts = {};
for (const t of ['products', 'categories', 'series', 'product_categories', 'product_features', 'product_attributes']) {
    counts[t] = db.prepare(`SELECT COUNT(*) as c FROM ${t}`).get().c;
}
console.log('Counts:', JSON.stringify(counts));

// Check all candidates
console.log('\n--- Candidate Verification ---');
const toUpdate = [];
const noop = [];
const blocked = [];

for (const c of candidates) {
    const product = db.prepare('SELECT id, series_id, name_ru FROM products WHERE id = ?').get(c.product_id);
    const series = db.prepare('SELECT id, name FROM series WHERE id = ?').get(c.proposed_series_id);
    
    if (!product) {
        blocked.push({ ...c, reason: 'PRODUCT_NOT_FOUND' });
        continue;
    }
    if (!series) {
        blocked.push({ ...c, reason: 'SERIES_NOT_FOUND' });
        continue;
    }
    
    if (product.series_id === c.proposed_series_id) {
        noop.push({ ...c, current_series_id: product.series_id, product_name: product.name_ru });
    } else {
        toUpdate.push({
            ...c,
            current_series_id: product.series_id,
            product_name: product.name_ru,
            series_name: series.name,
        });
    }
}

console.log(`Would update: ${toUpdate.length}`);
console.log(`No-op (already correct): ${noop.length}`);
console.log(`Blocked: ${blocked.length}`);

if (blocked.length > 0) {
    console.log('\n⚠ BLOCKED ROWS:');
    for (const b of blocked) {
        console.log(`  p=${b.product_id} | reason=${b.reason}`);
    }
}

// Per-series delta
console.log('\n--- Per-Series Delta ---');
const delta = {};
for (const u of toUpdate) {
    const key = u.proposed_series_name;
    delta[key] = (delta[key] || 0) + 1;
}
for (const [name, count] of Object.entries(delta).sort((a, b) => b[1] - a[1])) {
    console.log(`  +${count} → ${name}`);
}

// Dry-run log
const dryRunLog = {
    mode: isApply ? 'apply' : 'dry-run',
    timestamp: new Date().toISOString(),
    candidates_loaded: candidates.length,
    would_update: toUpdate.length,
    noop: noop.length,
    blocked: blocked.length,
    per_series_delta: delta,
    blocked_rows: blocked.map(b => ({ product_id: b.product_id, reason: b.reason })),
};

if (isDryRun) {
    const logPath = resolve(WORKSPACE, 'reports/OHMX_TAXONOMY_MENU_A4_DRYRUN_LOG.json');
    writeFileSync(logPath, JSON.stringify(dryRunLog, null, 2));
    console.log(`\nDry-run log written: ${logPath}`);
    
    if (blocked.length > 0) {
        console.log('\n❌ DRY-RUN FAILED — blocked rows present');
        process.exit(1);
    }
    
    console.log(`\n✅ DRY-RUN PASSED — ${toUpdate.length} rows ready to apply, ${noop.length} already correct`);
    db.close();
    process.exit(0);
}

// ============ APPLY ============
if (isApply) {
    console.log('\n=== APPLYING ===');
    
    if (blocked.length > 0) {
        console.log('❌ Cannot apply — blocked rows present');
        db.close();
        process.exit(1);
    }
    
    const updateStmt = db.prepare('UPDATE products SET series_id = ?, updated_at = datetime("now") WHERE id = ?');
    
    const applyLog = {
        ...dryRunLog,
        applied_at: new Date().toISOString(),
        updates: [],
        errors: [],
    };
    
    const applyTransaction = db.transaction(() => {
        for (const u of toUpdate) {
            try {
                const result = updateStmt.run(u.proposed_series_id, u.product_id);
                applyLog.updates.push({
                    product_id: u.product_id,
                    old_series_id: u.current_series_id,
                    new_series_id: u.proposed_series_id,
                    series_name: u.series_name,
                    changes: result.changes,
                });
            } catch (err) {
                applyLog.errors.push({
                    product_id: u.product_id,
                    error: err.message,
                });
            }
        }
    });
    
    try {
        applyTransaction();
        console.log(`Transaction committed: ${applyLog.updates.length} rows updated`);
        
        if (applyLog.errors.length > 0) {
            console.log(`⚠ Errors: ${applyLog.errors.length}`);
            for (const e of applyLog.errors) {
                console.log(`  p=${e.product_id}: ${e.error}`);
            }
        }
    } catch (err) {
        console.log(`❌ Transaction rolled back: ${err.message}`);
        applyLog.rollback_error = err.message;
        const logPath = resolve(WORKSPACE, 'reports/OHMX_TAXONOMY_MENU_A4_APPLY_LOG.json');
        writeFileSync(logPath, JSON.stringify(applyLog, null, 2));
        db.close();
        process.exit(1);
    }
    
    // Post-apply counts
    console.log('\n--- Post-apply Counts ---');
    for (const t of ['products', 'categories', 'series', 'product_categories', 'product_features', 'product_attributes']) {
        const c = db.prepare(`SELECT COUNT(*) as c FROM ${t}`).get().c;
        console.log(`  ${t}: ${c} (was: ${counts[t]})`);
    }
    
    const postIntegrity = db.pragma('integrity_check');
    console.log(`Integrity: ${postIntegrity[0].integrity_check}`);
    
    // Write apply log
    const logPath = resolve(WORKSPACE, 'reports/OHMX_TAXONOMY_MENU_A4_APPLY_LOG.json');
    writeFileSync(logPath, JSON.stringify(applyLog, null, 2));
    console.log(`\nApply log written: ${logPath}`);
    
    console.log(`\n✅ APPLY COMPLETE — ${applyLog.updates.length} rows updated`);
    db.close();
    process.exit(0);
}
