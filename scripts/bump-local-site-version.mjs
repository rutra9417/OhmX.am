#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const cwd = process.cwd();
const isDryRun = process.argv.includes('--dry-run');

const versionFile = path.resolve(cwd, 'client/src/config/siteVersion.ts');
const reportsDir = path.resolve(cwd, 'reports/local_versions');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function readText(file) {
  return fs.readFileSync(file, 'utf8');
}

function writeText(file, content) {
  fs.writeFileSync(file, content, 'utf8');
}

function parseVersion(content) {
  const m = content.match(/export const SITE_VERSION = "(v\d{4}\.\d{2}\.\d{2}\.\d+)";/);
  return m ? m[1] : null;
}

function todayStr(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}

function nextVersion(previousVersion) {
  const today = todayStr();
  if (!previousVersion) return `v${today}.1`;
  const m = previousVersion.match(/^v(\d{4}\.\d{2}\.\d{2})\.(\d+)$/);
  if (!m) return `v${today}.1`;
  const prevDate = m[1];
  const prevN = Number(m[2] || '0');
  if (prevDate === today) return `v${today}.${prevN + 1}`;
  return `v${today}.1`;
}

function getChangedFilesKnown() {
  return [
    'client/src/config/siteVersion.ts',
    'reports/local_versions/OHMX_LOCAL_VERSION_<version>.json',
    'reports/local_versions/OHMX_LOCAL_VERSION_<version>.md',
    'reports/local_versions/LATEST.json',
    'reports/local_versions/LATEST.md'
  ];
}

let previousVersion = null;
if (fs.existsSync(versionFile)) {
  previousVersion = parseVersion(readText(versionFile));
}
const version = nextVersion(previousVersion);
const timestamp = new Date().toISOString();

const record = {
  version,
  previousVersion,
  timestamp,
  workspace: cwd,
  changedFilesKnown: getChangedFilesKnown(),
  note: 'local only',
  productionChanged: false,
  dbChanged: false
};

const versionTs = `export const SITE_VERSION = "${version}";\n`;
const mdBody = [
  `# OHMX Local Version ${version}`,
  '',
  `- version: ${version}`,
  `- previousVersion: ${previousVersion ?? 'null'}`,
  `- timestamp: ${timestamp}`,
  `- workspace: ${cwd}`,
  '- note: local only',
  '- productionChanged: false',
  '- dbChanged: false'
].join('\n') + '\n';

if (isDryRun) {
  console.log(JSON.stringify({ dryRun: true, version, previousVersion, reportsDir, versionFile }, null, 2));
  process.exit(0);
}

ensureDir(path.dirname(versionFile));
writeText(versionFile, versionTs);
ensureDir(reportsDir);

const jsonPath = path.join(reportsDir, `OHMX_LOCAL_VERSION_${version}.json`);
const mdPath = path.join(reportsDir, `OHMX_LOCAL_VERSION_${version}.md`);
const latestJson = path.join(reportsDir, 'LATEST.json');
const latestMd = path.join(reportsDir, 'LATEST.md');

writeText(jsonPath, JSON.stringify(record, null, 2) + '\n');
writeText(mdPath, mdBody);
writeText(latestJson, JSON.stringify(record, null, 2) + '\n');
writeText(latestMd, mdBody);

console.log(version);
