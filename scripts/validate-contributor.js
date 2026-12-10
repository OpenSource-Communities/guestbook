#!/usr/bin/env node

/**
 * Validates contributor JSON files in contributors/.
 *
 * Usage:
 *   node scripts/validate-contributor.js                       # validate every file
 *   node scripts/validate-contributor.js contributors/me.json  # validate only the given file(s)
 *
 * Exits with code 1 if any file has errors.
 */

const fs = require('fs');
const path = require('path');

const CONTRIBUTORS_DIR = 'contributors';
const RC_FILE = '.all-contributorsrc';
const TEMPLATE_FILES = new Set(['example-contributor.json']);

// Contribution types supported by all-contributors (https://allcontributors.org/docs/en/emoji-key).
// `all-contributors generate` crashes on anything else, so unknown types are errors.
const VALID_CONTRIBUTIONS = [
    'a11y', 'audio', 'blog', 'bug', 'business', 'code', 'content', 'data',
    'design', 'doc', 'eventOrganizing', 'example', 'financial', 'fundingFinding',
    'ideas', 'infra', 'maintenance', 'mentoring', 'platform', 'plugin',
    'projectManagement', 'promotion', 'question', 'research', 'review',
    'security', 'talk', 'test', 'tool', 'translation', 'tutorial',
    'userTesting', 'video'
];

// GitHub usernames: alphanumerics and single hyphens, no leading/trailing hyphen, max 39 chars.
const GITHUB_USERNAME = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;

function listContributorFiles(dir = CONTRIBUTORS_DIR) {
    return fs.readdirSync(dir)
        .filter(f => f.endsWith('.json') && !TEMPLATE_FILES.has(f))
        .sort();
}

/**
 * Validates a single contributor file.
 * Returns { valid, errors, warnings, data }.
 */
function readContributorFile(filepath) {
    const filename = path.basename(filepath);
    const username = filename.replace(/\.json$/, '');
    const errors = [];
    const warnings = [];

    let data;
    try {
        data = JSON.parse(fs.readFileSync(filepath, 'utf8'));
    } catch (e) {
        return { valid: false, errors: [`Invalid JSON: ${e.message}`], warnings, data: null };
    }

    if (typeof data !== 'object' || data === null || Array.isArray(data)) {
        return { valid: false, errors: ['File must contain a single JSON object'], warnings, data: null };
    }

    for (const field of ['name', 'github', 'profile']) {
        if (typeof data[field] !== 'string' || data[field].trim() === '') {
            errors.push(`Missing required field: "${field}"`);
        }
    }

    if (typeof data.github === 'string' && data.github.trim() !== '') {
        if (!GITHUB_USERNAME.test(data.github)) {
            errors.push(`"github" must be a GitHub username (letters, numbers, single hyphens), got "${data.github}"`);
        }
        if (data.github !== username) {
            errors.push(`Filename must match the "github" field exactly: rename to ${data.github}.json or set "github": "${username}"`);
        }
    }

    if (typeof data.profile === 'string' && data.profile.trim() !== '' && !/^https?:\/\/\S+$/i.test(data.profile)) {
        errors.push(`"profile" must be a full URL starting with https:// (e.g. https://github.com/${username})`);
    }

    if (!Array.isArray(data.contributions)) {
        errors.push('"contributions" must be an array, e.g. ["code", "doc"]');
    } else if (data.contributions.length === 0) {
        errors.push('"contributions" cannot be empty, e.g. ["code", "doc"]');
    } else {
        const unknown = data.contributions.filter(c => !VALID_CONTRIBUTIONS.includes(c));
        if (unknown.length) {
            errors.push(`Unknown contribution type(s): ${unknown.join(', ')}. Allowed: ${VALID_CONTRIBUTIONS.join(', ')}`);
        }
        const dupes = data.contributions.filter((c, i) => data.contributions.indexOf(c) !== i);
        if (dupes.length) {
            warnings.push(`Duplicate contribution type(s): ${[...new Set(dupes)].join(', ')}`);
        }
    }

    const knownKeys = new Set(['name', 'github', 'profile', 'contributions']);
    const extra = Object.keys(data).filter(k => !knownKeys.has(k));
    if (extra.length) {
        warnings.push(`Unused field(s) will be ignored: ${extra.join(', ')}`);
    }

    return { valid: errors.length === 0, errors, warnings, data };
}

/**
 * Finds files whose usernames collide case-insensitively (e.g. Foo.json and foo.json).
 * Returns a Map of filename -> error message.
 */
function findDuplicates(files) {
    const seen = new Map();
    const problems = new Map();
    for (const file of files) {
        const key = file.slice(0, -5).toLowerCase();
        if (seen.has(key)) {
            const msg = `Duplicate contributor: ${seen.get(key)} and ${file} refer to the same GitHub user`;
            problems.set(file, msg);
            problems.set(seen.get(key), msg);
        } else {
            seen.set(key, file);
        }
    }
    return problems;
}

function main() {
    const requested = process.argv.slice(2);

    if (!fs.existsSync(CONTRIBUTORS_DIR)) {
        console.log(`❌ ${CONTRIBUTORS_DIR}/ directory not found. Run this from the repository root.`);
        process.exit(1);
    }

    const allFiles = listContributorFiles();
    const duplicates = findDuplicates(allFiles);

    let files;
    if (requested.length) {
        files = requested.map(f => path.basename(f));
    } else {
        files = allFiles;
    }

    if (files.length === 0) {
        console.log('❌ No contributor JSON files found!');
        process.exit(1);
    }

    console.log(`🔍 Validating ${files.length} contributor file${files.length === 1 ? '' : 's'}...\n`);

    const failed = [];
    let warningCount = 0;

    for (const file of files) {
        const filepath = path.join(CONTRIBUTORS_DIR, file);
        if (!fs.existsSync(filepath)) {
            console.log(`❌ ${file}\n   ❌ File not found: ${filepath}`);
            failed.push({ file, errors: ['File not found'] });
            continue;
        }
        if (TEMPLATE_FILES.has(file)) {
            console.log(`⏭️  ${file} (template, skipped)`);
            continue;
        }

        const result = readContributorFile(filepath);
        if (duplicates.has(file)) {
            result.errors.push(duplicates.get(file));
            result.valid = false;
        }

        if (result.valid && result.warnings.length === 0) {
            console.log(`✅ ${file}`);
        } else {
            console.log(`${result.valid ? '⚠️ ' : '❌'} ${file}`);
            result.errors.forEach(e => console.log(`   ❌ ${e}`));
            result.warnings.forEach(w => console.log(`   ⚠️  ${w}`));
        }
        warningCount += result.warnings.length;
        if (!result.valid) failed.push({ file, errors: result.errors });
    }

    console.log('\n📊 Validation Summary:');
    console.log(`  Files checked: ${files.length}`);
    console.log(`  Valid: ${files.length - failed.length}`);
    console.log(`  Errors: ${failed.length}`);
    console.log(`  Warnings: ${warningCount}`);

    if (failed.length > 0) {
        console.log('\n❌ Validation failed in:');
        failed.forEach(({ file, errors }) => {
            console.log(`  • ${file}`);
            errors.forEach(e => console.log(`      ${e}`));
        });
        console.log('\n💡 See docs/guides/contributor-guide.md for the expected format.');
        process.exit(1);
    }

    console.log('\n✅ All contributor files are valid!');
}

if (require.main === module) {
    main();
}

module.exports = {
    CONTRIBUTORS_DIR,
    RC_FILE,
    VALID_CONTRIBUTIONS,
    listContributorFiles,
    readContributorFile,
    findDuplicates
};
