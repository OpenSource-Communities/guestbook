#!/usr/bin/env node

/**
 * Syncs contributors/*.json into .all-contributorsrc.
 *
 * This is the step the "Update Contributors" GitHub Action runs after a
 * contributor PR is merged. It is deliberately non-destructive:
 *   - every contributors/<login>.json is added to .all-contributorsrc if missing
 *   - an existing entry is updated when its JSON file changed name/profile/contributions
 *   - entries that exist in .all-contributorsrc but have no JSON file are KEPT
 *     (nobody is ever removed from the README by this script)
 *   - the existing order is preserved, new contributors are appended
 *
 * Usage:
 *   node scripts/sync-contributors.js            # sync JSON -> .all-contributorsrc
 *   node scripts/sync-contributors.js --check    # exit 1 if any config entry has no JSON file
 *   node scripts/sync-contributors.js --backfill # write a JSON file for each config entry missing one
 *   node scripts/sync-contributors.js --dry-run  # report, but don't write anything
 */

const fs = require('fs');
const path = require('path');
const { CONTRIBUTORS_DIR, RC_FILE, listContributorFiles, readContributorFile } = require('./validate-contributor');

function readRc() {
    return JSON.parse(fs.readFileSync(RC_FILE, 'utf8'));
}

function sameList(a, b) {
    return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v, i) => v === b[i]);
}

function toRcEntry(data, existing) {
    const login = existing ? existing.login : data.github;
    return {
        login,
        name: data.name,
        avatar_url: (existing && existing.avatar_url) || `https://avatars.githubusercontent.com/${login}`,
        profile: data.profile || `https://github.com/${login}`,
        contributions: data.contributions
    };
}

function sync({ dryRun = false } = {}) {
    const rc = readRc();
    const byLogin = new Map(rc.contributors.map(c => [c.login.toLowerCase(), c]));
    const added = [];
    const updated = [];
    const invalid = [];

    for (const file of listContributorFiles()) {
        const result = readContributorFile(path.join(CONTRIBUTORS_DIR, file));
        if (!result.valid) {
            invalid.push({ file, errors: result.errors });
            continue;
        }
        const data = result.data;
        const existing = byLogin.get(data.github.toLowerCase());
        const next = toRcEntry(data, existing);

        if (!existing) {
            rc.contributors.push(next);
            byLogin.set(next.login.toLowerCase(), next);
            added.push(next.login);
        } else if (
            existing.name !== next.name ||
            existing.profile !== next.profile ||
            !sameList(existing.contributions, next.contributions)
        ) {
            Object.assign(existing, next);
            updated.push(existing.login);
        }
    }

    const jsonLogins = new Set(listContributorFiles().map(f => f.slice(0, -5).toLowerCase()));
    const rcOnly = rc.contributors.filter(c => !jsonLogins.has(c.login.toLowerCase())).map(c => c.login);

    const changed = added.length > 0 || updated.length > 0;
    if (changed && !dryRun) {
        fs.writeFileSync(RC_FILE, JSON.stringify(rc, null, 2) + '\n');
    }

    return { rc, added, updated, invalid, rcOnly, changed };
}

function backfill(rc, rcOnly) {
    const written = [];
    for (const login of rcOnly) {
        const entry = rc.contributors.find(c => c.login === login);
        const target = path.join(CONTRIBUTORS_DIR, `${login}.json`);
        const data = {
            name: entry.name || login,
            github: login,
            profile: entry.profile || `https://github.com/${login}`,
            contributions: entry.contributions && entry.contributions.length ? entry.contributions : ['code']
        };
        fs.writeFileSync(target, JSON.stringify(data, null, 2) + '\n');
        written.push(target);
    }
    return written;
}

function main() {
    const args = new Set(process.argv.slice(2));
    const dryRun = args.has('--dry-run');

    if (!fs.existsSync(RC_FILE)) {
        console.error(`❌ ${RC_FILE} not found. Run this from the repository root.`);
        process.exit(1);
    }

    const { rc, added, updated, invalid, rcOnly, changed } = sync({ dryRun });

    console.log(`🔄 Syncing ${CONTRIBUTORS_DIR}/*.json → ${RC_FILE}${dryRun ? ' (dry run)' : ''}\n`);
    added.forEach(l => console.log(`  ➕ added    ${l}`));
    updated.forEach(l => console.log(`  ✏️  updated  ${l}`));
    invalid.forEach(({ file, errors }) => {
        console.log(`  ⚠️  skipped  ${file} (invalid: ${errors.join('; ')})`);
    });

    console.log('\n📊 Summary:');
    console.log(`  Contributors in ${RC_FILE}: ${rc.contributors.length}`);
    console.log(`  Added: ${added.length}`);
    console.log(`  Updated: ${updated.length}`);
    console.log(`  Skipped (invalid JSON file): ${invalid.length}`);
    console.log(`  In ${RC_FILE} but without a JSON file: ${rcOnly.length}`);

    if (rcOnly.length > 0) {
        console.log(`\nℹ️  These contributors only exist in ${RC_FILE} (added before the JSON process):`);
        console.log(`   ${rcOnly.join(', ')}`);
        console.log(`   Run "npm run contributors:backfill" to create a JSON file for each of them.`);
    }

    if (args.has('--backfill') && !dryRun) {
        const written = backfill(rc, rcOnly);
        console.log(`\n📝 Backfilled ${written.length} JSON file(s).`);
    }

    if (changed) {
        console.log(`\n✅ ${dryRun ? 'Would update' : 'Updated'} ${RC_FILE}. Run "npx all-contributors generate" to refresh the README.`);
    } else {
        console.log(`\n✅ ${RC_FILE} is already up to date.`);
    }

    if (args.has('--check') && rcOnly.length > 0) {
        console.log('\n❌ --check failed: every contributor should have a contributors/<login>.json file.');
        process.exit(1);
    }
    if (invalid.length > 0) {
        console.log('\n❌ Some contributor files are invalid and were skipped. Run "npm run contributors:validate".');
        process.exit(1);
    }
}

if (require.main === module) {
    main();
}

module.exports = { sync, backfill };
