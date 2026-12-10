# Conflict-Free Contributors System

This document explains how the contributor process works under the hood and what maintainers need to know.

## What Changed?

### Before (Old System)
- Contributors edited `README.md` and `.all-contributorsrc` directly (via `npm run contributors:add`)
- Multiple simultaneous PRs caused merge conflicts
- Beginners struggled with conflict resolution

### After (New System)
- Each contributor adds one file: `contributors/<github-username>.json`
- A GitHub Action syncs those files into `.all-contributorsrc` and regenerates the README
- Zero merge conflicts, even with simultaneous contributions

## How It Fits Together

```
contributors/
├── <username>.json              # one file per contributor (source of truth)
├── example-contributor.json     # template, ignored by the tooling
└── README.md                    # pointer to the guides

scripts/
├── validate-contributor.js      # validates contributor files (npm run contributors:validate)
├── preview-contribution.js      # read-only preview (npm run contributors:preview <user>)
└── sync-contributors.js         # merges JSON files into .all-contributorsrc (npm run contributors:sync)

.github/workflows/
├── validate-contributor.yml     # on PRs: one file per PR, valid content, no README edits
├── update-contributors.yml      # on push to main: sync + regenerate README + commit
├── welcome-new-contributor.yml  # on merged PR: congratulations comment
└── intro_course_contributor.yml # on opened PR: course welcome comment

docs/guides/
├── contributor-guide.md         # instructions for contributors
└── testing-your-contribution.md # how to confirm it worked
```

### Workflow, step by step

1. A contributor opens a PR adding `contributors/<username>.json`.
2. **Validate Contributor** runs. For non-maintainers (PRs from forks by people who are not org members or collaborators) it fails the PR if it adds more than one contributor file or touches anything else (especially `README.md`), and it runs `scripts/validate-contributor.js` on the changed files.
3. A maintainer approves and squash-merges.
4. **Update Contributors** runs on `main`:
   - `node scripts/sync-contributors.js` adds any JSON contributor missing from `.all-contributorsrc` and updates entries whose JSON changed. **It never removes anyone**, and it preserves the existing order.
   - `npx all-contributors generate` rewrites the contributors table in `README.md`.
   - The two files are committed and pushed with `[skip ci]`.
   - A `concurrency` group serialises runs, and the push is retried after a rebase, so merging several PRs in quick succession is safe.
5. **Welcome New Contributors** comments on the merged PR.

### JSON file format

```json
{
  "name": "Required: display name",
  "github": "Required: GitHub username, must match the filename exactly",
  "profile": "Required: full https:// URL (personal site or https://github.com/<username>)",
  "contributions": ["Required: one or more all-contributors types"]
}
```

Validation rules (see `scripts/validate-contributor.js`):
- valid JSON object with all four fields
- `github` is a well-formed GitHub username and equals the filename
- `profile` starts with `http://` or `https://`
- `contributions` is a non-empty array of known types (`all-contributors generate` crashes on unknown types)
- no two files refer to the same user with different capitalisation

## Maintainer Setup

### Branch ruleset bypass (required once)

The `main` branch ruleset requires pull requests with an approval and has no bypass actors, so the default `GITHUB_TOKEN` cannot push the README update. Until this is configured the **Update Contributors** workflow will fail at the push step with a clear error.

1. Create a token that is allowed to bypass the ruleset. Either:
   - add a **GitHub App** as a bypass actor on the ruleset and use its installation token, or
   - add the **Repository admin** role as a bypass actor and create a fine-grained personal access token (repo: `guestbook`, permission: *Contents: read and write*) from an admin account.
2. Save it as a repository secret named **`CONTRIBUTORS_TOKEN`**.
3. Re-run the failed workflow (or trigger it manually from the Actions tab via *Run workflow*).

### Keeping the JSON files complete

If someone is ever added to `.all-contributorsrc` without a JSON file (for example by merging an old-style PR), run:

```bash
npm run contributors:backfill   # writes contributors/<login>.json for each missing entry
npm run contributors:validate
```

`npm run contributors:sync -- --check` exits non-zero if any entry in `.all-contributorsrc` has no JSON file.

### Regenerating the README locally

```bash
npm run contributors:generate   # sync + all-contributors generate
```

## For Contributors With an Open Old-Style PR

1. Look at the files you changed in your old PR and extract your details
2. Create `contributors/<your-username>.json` with that information (see [the contributor guide](guides/contributor-guide.md))
3. Open a new PR with just that file and close the old one

## Rollback Plan

1. Disable the three contributor workflows in the Actions tab
2. Restore the old PR template and contributing guidelines
3. Contributors go back to `npx all-contributors add`
4. Keep the JSON files; they don't interfere with the old process

## Troubleshooting

### "Update Contributors" fails at "Commit and push"
The branch ruleset is blocking the push. Follow **Maintainer Setup** above.

### "Validate Contributor" fails
Open the job summary: it prints the validator output with the exact error for each file.

### README not updating
- Check the Actions tab for the latest **Update Contributors** run
- Run `npm run contributors:generate` locally and open a PR with the result if you need to unblock someone quickly

## Support Resources

- **For Contributors**: [docs/guides/contributor-guide.md](guides/contributor-guide.md)
- **For Verifying**: [docs/guides/testing-your-contribution.md](guides/testing-your-contribution.md)
- **For Maintainers**: [docs/TESTING_GUIDE.md](TESTING_GUIDE.md)
- **Troubleshooting**: [docs/TROUBLESHOOTING.md](TROUBLESHOOTING.md)
