# Contributor Guide: Adding Yourself to the Guestbook

Welcome! 🎉 This guide walks you through adding yourself to the guestbook.

Instead of editing the main `README.md` (which caused merge conflicts), you add **one small JSON file** with your details. A GitHub Action updates the README for you after your pull request is merged.

## Step-by-Step Instructions

### 1. Create an issue first

- Go to the [guestbook issues page](https://github.com/OpenSource-Communities/guestbook/issues)
- Click **New issue** and choose **➕ Add contributors**
- Fill in the form and click **Submit new issue**
- **Note your issue number** (for example `#123`). You'll need it for your pull request.

> **Tip:** Opening an issue before you start is a best practice in open source. It lets maintainers track contributions and discuss them before work begins.

### 2. Fork and clone the repository

- Fork this repository to your GitHub account
- Clone your fork and move into it:

  ```bash
  git clone https://github.com/YOUR-USERNAME/guestbook.git
  cd guestbook
  ```

### 3. Install dependencies

You need [Node.js](https://nodejs.org/) (LTS version). Then run:

```bash
npm install
```

### 4. Create a branch

```bash
git checkout -b add-YOUR-USERNAME
```

### 5. Create your contributor file

In the `contributors/` directory, create a file named `YOUR-USERNAME.json`, where `YOUR-USERNAME` is your GitHub username **spelled exactly as it appears on GitHub**, including capital letters. For example, the user `BekahHW` creates `contributors/BekahHW.json`.

Copy this template into the file and fill in your details:

```json
{
  "name": "Your Full Name",
  "github": "YOUR-USERNAME",
  "profile": "https://github.com/YOUR-USERNAME",
  "contributions": ["code", "doc"]
}
```

All four fields are required:

| Field | What to put there |
| --- | --- |
| `name` | The name you want shown in the guestbook |
| `github` | Your GitHub username. It must match the filename exactly. |
| `profile` | A full URL (starting with `https://`). Use your personal website if you have one, otherwise your GitHub profile: `https://github.com/YOUR-USERNAME` |
| `contributions` | One or more contribution types from the list below |

### 6. Choose your contribution types

Pick any of these for the `contributions` array. Most guestbook contributors use `"code"` and `"doc"`.

| Type | Meaning | | Type | Meaning |
| --- | --- | --- | --- | --- |
| `a11y` | Accessibility | | `mentoring` | Mentoring |
| `audio` | Audio / podcasts | | `platform` | Packaging / porting |
| `blog` | Blog posts | | `plugin` | Plugins / utility libraries |
| `bug` | Bug reports | | `projectManagement` | Project management |
| `business` | Business development | | `promotion` | Promotion |
| `code` | Code | | `question` | Answering questions |
| `content` | Content creation | | `research` | Research |
| `data` | Data | | `review` | Code reviews |
| `design` | Design | | `security` | Security |
| `doc` | Documentation | | `talk` | Talks / presentations |
| `eventOrganizing` | Event organizing | | `test` | Testing |
| `example` | Examples | | `tool` | Tools |
| `financial` | Financial support | | `translation` | Translations |
| `fundingFinding` | Finding funding | | `tutorial` | Tutorials |
| `ideas` | Ideas and planning | | `userTesting` | User testing |
| `infra` | Infrastructure | | `video` | Videos |
| `maintenance` | Maintenance | | | |

**Example:** if your GitHub username is `johndoe`, create `contributors/johndoe.json`:

```json
{
  "name": "John Doe",
  "github": "johndoe",
  "profile": "https://johndoe.dev",
  "contributions": ["code", "doc", "tutorial"]
}
```

### 7. Preview your contribution

Run this to check your file and see how your profile will look. It doesn't change any files.

```bash
npm run contributors:preview YOUR-USERNAME
```

If it reports an error, fix your JSON file and run it again. When it passes, it prints the exact git commands for the next step.

### 8. Commit and push your file

```bash
git add contributors/YOUR-USERNAME.json
git commit -m "feat: Add Your Name as a contributor"
git push origin add-YOUR-USERNAME
```

### 9. Open your pull request

- Go to your fork on GitHub and click **Compare & pull request**
- Title your PR exactly like this: `feat: Add Your Name as a contributor`
- In the description, tick **Adding myself as a new contributor** and add `Closes #123` (replace `123` with your issue number from Step 1)
- Your PR should contain **only one file**: your `contributors/YOUR-USERNAME.json`. Don't edit `README.md` or anything else.

> **Why `Closes #123`?** It links your PR to your issue and closes the issue automatically when the PR is merged. This is a common open source convention.

### 10. Wait for the checks and the review

Within a minute or two, a check called **Validate Contributor** runs on your PR. If it fails, open its details to see what to fix, then push a new commit to the same branch. A maintainer will review and merge your PR.

### 11. After your PR is merged

A GitHub Action named **Update Contributors** adds you to the contributors table in the README and posts a congratulations comment on your PR. This usually takes a few minutes. See [Testing Your Contribution](testing-your-contribution.md) to confirm it worked.

## Need Help?

- Check the [Troubleshooting Guide](../TROUBLESHOOTING.md)
- Look at existing files in [`contributors/`](../../contributors) for examples
- Ask in [GitHub Discussions](https://github.com/OpenSource-Communities/guestbook/discussions)
- Read the [Contributing Guidelines](../../CONTRIBUTING.md)
