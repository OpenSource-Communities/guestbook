# Troubleshooting Guide

## Common Issues and Solutions

### npm command not found
**Problem:** When running `npm install`, you get "command not found"

**Solution:** You need to install Node.js:
- Download from [nodejs.org](https://nodejs.org/)
- Choose the LTS version
- After installation, restart your terminal

### JSON validation errors
**Problem:** Your contributor file shows as invalid

**Common causes:**
1. **Missing comma:** Each line except the last needs a comma
2. **Wrong quotes:** Use double quotes (") not single quotes (')
3. **Username mismatch:** The filename must match the `github` field exactly, including capital letters
4. **Missing `profile`:** Use `https://github.com/your-username` if you have no website
5. **Unknown contribution type:** Only the types listed in the [contributor guide](guides/contributor-guide.md) are allowed

**Example of correct format:**
```json
{
  "name": "Jane Doe",
  "github": "janedoe",
  "profile": "https://github.com/janedoe",
  "contributions": ["code", "doc"]
}
```

### Preview script shows "File not found"
**Problem:** Running `npm run contributors:preview username` shows file not found

**Solutions:**
1. Make sure you're in the repository root directory
2. Check that your file is named correctly: `contributors/username.json`
3. Spell the username exactly as it appears on GitHub (capital letters matter)

### Contributions not showing in README after merge
**Problem:** Your PR was merged but you don't see your profile in the README

**Explanation:** The GitHub Action needs a few minutes to run and update the README. Check back in 5-10 minutes.

### "Validate Contributor" check failed on my PR
**Problem:** The PR check is red

**Solutions:**
1. Click **Details** on the check; the job summary lists the exact error for each file
2. Make sure your PR adds only your `contributors/<username>.json` and nothing else (no `README.md` changes)
3. Fix the file locally, run `npm run contributors:preview <username>`, then push again to the same branch

### Script errors
**Problem:** An `npm run contributors:*` command fails

**Solutions:**
1. Run `npm install` first
2. Run the command from the repository root directory
3. Make sure you are using Node.js 18 or newer (`node --version`)

**Note:** All scripts are JavaScript, so you only need Node.js installed (no Python required)

## Still Having Issues?

If you're still experiencing problems:

1. Check [GitHub Discussions](https://github.com/OpenSource-Communities/guestbook/discussions)
2. Search existing issues
3. Create a new issue with:
   - The command you ran
   - The full error message
   - Your operating system

## Alternative: Manual Validation

If the scripts aren't working for you:

1. Create your JSON file manually
2. Validate it at [jsonlint.com](https://jsonlint.com/)
3. Ensure:
   - Filename matches your GitHub username
   - All required fields are present
   - Valid contribution types are used
4. Submit your PR

The GitHub Actions will validate your contribution when you submit the PR!