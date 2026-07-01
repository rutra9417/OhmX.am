import Database from 'better-sqlite3';

const args = process.argv.slice(2);
const isApply = args.includes('--apply');
const isDryRun = args.includes('--dry-run');

if (!isApply && !isDryRun) {
  console.error('Error: Must specify either --apply or --dry-run');
  process.exit(1);
}

const db = new Database('data/electro.db');

const schema = `
CREATE TABLE IF NOT EXISTS product_attributes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL,
  attribute_key TEXT NOT NULL,
  value_text TEXT,
  value_number REAL,
  value_unit TEXT,
  confidence REAL NOT NULL DEFAULT 1.0,
  source TEXT NOT NULL,
  evidence TEXT,
  extraction_version TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(product_id, attribute_key, value_text, value_number, value_unit),
  FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_product_attributes_product_id
ON product_attributes(product_id);

CREATE INDEX IF NOT EXISTS idx_product_attributes_key_text
ON product_attributes(attribute_key, value_text);

CREATE INDEX IF NOT EXISTS idx_product_attributes_key_number
ON product_attributes(attribute_key, value_number);

CREATE TABLE IF NOT EXISTS series_normalization (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  canonical_series_id INTEGER NOT NULL,
  alias_text TEXT NOT NULL,
  normalized_alias TEXT NOT NULL,
  source TEXT NOT NULL,
  confidence REAL NOT NULL DEFAULT 1.0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(canonical_series_id, normalized_alias),
  FOREIGN KEY(canonical_series_id) REFERENCES series(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_series_normalization_alias
ON series_normalization(normalized_alias);

CREATE INDEX IF NOT EXISTS idx_series_normalization_series
ON series_normalization(canonical_series_id);
`;

if (isDryRun) {
  console.log('--- DRY RUN: Schema Creation ---');
  console.log(schema);
  console.log('--- END DRY RUN ---');
} else if (isApply) {
  console.log('Applying schema migration...');
  try {
    db.exec(schema);
    console.log('Schema created successfully.');
  } catch (err) {
    console.error('Failed to apply schema:', err.message);
    process.exit(1);
  }
}

db.close();
