#!/usr/bin/env node
import fs from 'fs';
import path from 'path';

const filePath = path.resolve(process.cwd(), 'client/src/config/siteVersion.ts');

function readVersion(content) {
  const m = content.match(/export const SITE_VERSION = "(v[0-9]{4}.[0-9]{2}.[0-9]{2}.[0-9]+)";/);
  return m ? m[1] : null;
}

function formatVersion(date, n) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `v${yyyy}.${mm}.${dd}.${n}`;
}

const today = new Date();
let content;
try {
  content = fs.readFileSync(filePath, 'utf8');
} catch (err) {
  console.error('Failed to read siteVersion.ts at', filePath);
  process.exit(1);
}

const current = readVersion(content);
let next;
if (current) {
  const parts = current.split('.');
  const datePart = parts.slice(0,3).join('.').replace(/^v/, '');
  const currentDate = datePart;
  const todayStr = `${today.getFullYear()}.${String(today.getMonth()+1).padStart(2,'0')}.${String(today.getDate()).padStart(2,'0')}`;
  if (currentDate === todayStr) {
    const n = parseInt(parts[3] || '0', 10) + 1;
    next = formatVersion(today, n);
  } else {
    next = formatVersion(today, 1);
  }
} else {
  next = formatVersion(today, 1);
}

const newContent = `export const SITE_VERSION = "${next}";\n`;
fs.writeFileSync(filePath, newContent, 'utf8');
console.log(next);
