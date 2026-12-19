#!/usr/bin/env node
/**
 * Zero-dependency integrity checks for DSA Tracker.
 * Run from any working directory: node scripts/validate-project.mjs
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import vm from 'node:vm';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
const checks = [];

function pass(message) { checks.push(message); }
function fail(message) { failures.push(message); }

function walk(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(fullPath) : [fullPath];
  });
}

const indexPath = path.join(root, 'index.html');
if (!existsSync(indexPath)) {
  fail('Missing index.html at the project root.');
} else {
  const html = readFileSync(indexPath, 'utf8');
  const localReferences = [
    ...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi),
    ...html.matchAll(/<link\b[^>]*\bhref=["']([^"']+)["'][^>]*>/gi)
  ];

  for (const match of localReferences) {
    const reference = match[1];
    if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(reference)) continue;
    const cleanReference = reference.split(/[?#]/, 1)[0];
    const target = path.resolve(root, cleanReference);
    if (!target.startsWith(root + path.sep) || !existsSync(target)) {
      fail('Broken or unsafe local asset reference in index.html: ' + reference);
    }
  }
  pass('Checked ' + localReferences.length + ' local script and stylesheet references.');

  const expectedScripts = [
    'data/catalogue-data.js',
    'js/tools-drawer.js',
    'js/catalogue.js',
    'js/state.js',
    'js/activity.js',
    'js/practice-journal.js',
    'js/focus-sessions.js',
    'js/progress-backup.js',
    'js/dashboard.js',
    'js/pattern-playbook.js',
    'js/skill-gap.js',
    'js/problem-workspace.js',
    'js/mock-interview.js',
    'js/learning-cockpit.js'
  ];
  const actualScripts = [...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)]
    .map((match) => match[1]);
  if (JSON.stringify(actualScripts) !== JSON.stringify(expectedScripts)) {
    fail('Main application script order differs from the documented dependency order.');
  } else {
    pass('Main application scripts are present in the expected dependency order.');
  }
}

const cataloguePath = path.join(root, 'data', 'catalogue-data.js');
if (!existsSync(cataloguePath)) {
  fail('Missing data/catalogue-data.js.');
} else {
  try {
    const sandbox = { window: {} };
    vm.runInNewContext(readFileSync(cataloguePath, 'utf8'), sandbox, {
      filename: 'data/catalogue-data.js',
      timeout: 1000
    });
    const raw = sandbox.window.DSA_CATALOGUE_RAW;
    if (typeof raw !== 'string') throw new Error('DSA_CATALOGUE_RAW was not initialized.');
    const rows = raw.split(/\r?\n/).filter((line) => line.trim());
    const sections = [];
    let current = null;

    for (const line of rows) {
      if (line.startsWith('@@')) {
        const match = line.match(/^@@(\d+)\|(.+)$/);
        if (!match) throw new Error('Malformed pattern header: ' + line);
        current = { number: Number(match[1]), name: match[2], problems: 0 };
        sections.push(current);
      } else {
        if (!current || !line.includes('|')) throw new Error('Malformed problem row: ' + line);
        const difficulty = line.slice(line.lastIndexOf('|') + 1).trim();
        if (!['Easy', 'Medium', 'Hard'].includes(difficulty)) {
          throw new Error('Invalid difficulty in catalogue row: ' + line);
        }
        current.problems += 1;
      }
    }

    if (sections.length !== 41) throw new Error('Expected 41 patterns; found ' + sections.length + '.');
    if (sections.some((section, index) => section.number !== index + 1)) {
      throw new Error('Pattern headers must be numbered consecutively from 1 to 41.');
    }
    if (sections.some((section) => section.problems !== 20)) {
      throw new Error('Every pattern must contain exactly 20 problems.');
    }
    if (sections.reduce((total, section) => total + section.problems, 0) !== 820) {
      throw new Error('Expected exactly 820 catalogue problems.');
    }
    pass('Catalogue integrity verified: 41 patterns, 20 problems each, 820 total.');
  } catch (error) {
    fail('Catalogue validation failed: ' + error.message);
  }
}

const javascriptFiles = walk(root)
  .filter((file) => file.endsWith('.js') && !file.includes(path.sep + 'node_modules' + path.sep));

for (const file of javascriptFiles) {
  const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  if (result.status !== 0) {
    fail('JavaScript syntax error in ' + path.relative(root, file) + ':\n' + (result.stderr || result.stdout));
  }
}
if (javascriptFiles.length) pass('JavaScript syntax checked in ' + javascriptFiles.length + ' files.');

for (const message of checks) console.log('✓ ' + message);
if (failures.length) {
  for (const message of failures) console.error('✗ ' + message);
  console.error('\nValidation failed: ' + failures.length + ' issue(s).');
  process.exitCode = 1;
} else {
  console.log('\nAll ' + checks.length + ' validation groups passed.');
}
