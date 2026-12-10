#!/usr/bin/env node

/**
 * Preview how a contributor JSON file will appear in the README.
 * Read-only: it never modifies any files.
 *
 * Usage: node scripts/preview-contribution.js your-github-username
 */

const fs = require('fs');
const path = require('path');
const { CONTRIBUTORS_DIR, readContributorFile } = require('./validate-contributor');

const CONTRIBUTION_ICONS = {
    a11y: '♿️', audio: '🔊', blog: '📝', bug: '🐛',
    business: '💼', code: '💻', content: '🖋', data: '🔣',
    design: '🎨', doc: '📖', eventOrganizing: '📋', example: '💡',
    financial: '💵', fundingFinding: '🔍', ideas: '🤔', infra: '🚇',
    maintenance: '🚧', mentoring: '🧑‍🏫', platform: '📦', plugin: '🔌',
    projectManagement: '📆', promotion: '📣', question: '💬', research: '🔬',
    review: '👀', security: '🛡️', talk: '📢', test: '⚠️',
    tool: '🔧', translation: '🌍', tutorial: '✅', userTesting: '📓',
    video: '📹'
};

function previewContributor(username) {
    const contributorFile = path.join(CONTRIBUTORS_DIR, `${username}.json`);

    if (!fs.existsSync(contributorFile)) {
        console.log(`❌ File not found: ${contributorFile}`);
        console.log(`💡 Create ${contributorFile} first! See docs/guides/contributor-guide.md`);
        return false;
    }

    const result = readContributorFile(contributorFile);
    if (!result.valid) {
        console.log(`❌ ${contributorFile} has errors:`);
        result.errors.forEach(e => console.log(`   ❌ ${e}`));
        return false;
    }
    result.warnings.forEach(w => console.log(`⚠️  ${w}`));

    const { name, github, contributions } = result.data;
    const profile = result.data.profile;

    console.log('✅ Contributor file validation passed!\n');
    console.log('🎨 Preview of your contributor profile:');
    console.log('='.repeat(50));
    console.log(`👤 Name: ${name}`);
    console.log(`🔗 Profile: ${profile}`);
    console.log(`📷 Avatar: https://avatars.githubusercontent.com/${github}`);
    console.log(`🎯 Contributions: ${contributions.join(', ')}\n`);

    console.log('🏷️  Your contribution icons:');
    contributions.forEach(c => console.log(`   ${CONTRIBUTION_ICONS[c]} ${c}`));

    console.log('\n📱 How it will look in the README:');
    console.log('='.repeat(50));
    const iconsHtml = contributions
        .map(c => `<a href="#${c}-${github}" title="${c}">${CONTRIBUTION_ICONS[c]}</a>`)
        .join(' ');
    console.log(`
<td align="center" valign="top" width="14.28%">
  <a href="${profile}">
    <img src="https://avatars.githubusercontent.com/${github}?s=100" width="100px;" alt="${name}"/>
    <br />
    <sub><b>${name}</b></sub>
  </a>
  <br />
  ${iconsHtml}
</td>`);
    console.log('\n' + '='.repeat(50));
    console.log('✅ Your contribution looks great!\n');
    console.log('🚀 Next steps:');
    console.log(`  1. git add ${contributorFile}`);
    console.log(`  2. git commit -m "feat: Add ${name} as a contributor"`);
    console.log('  3. git push origin your-branch-name');
    console.log('  4. Open a pull request on GitHub titled "feat: Add [Your Name] as a contributor"');
    console.log('\n💡 After your PR is merged, a GitHub Action adds this profile to the README automatically.');
    return true;
}

function main() {
    const args = process.argv.slice(2);
    if (args.length !== 1) {
        console.log('Usage: npm run contributors:preview your-github-username');
        console.log('Example: npm run contributors:preview johndoe');
        process.exit(1);
    }

    if (!previewContributor(args[0])) {
        console.log('\n🔧 Need help?');
        console.log('  - Check the template in docs/guides/contributor-guide.md');
        console.log('  - Validate your JSON syntax at https://jsonlint.com/');
        console.log('  - Ask in GitHub Discussions: https://github.com/OpenSource-Communities/guestbook/discussions');
        process.exit(1);
    }
}

if (require.main === module) {
    main();
}
