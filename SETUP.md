# Set up GitHub Actions CI/CD for cjmaybe

These workflows are designed for `cjmaybe/cli-cjmaybe` and the npm package `cjmaybe`.

## 1. Copy the workflows into your repository

Copy the `.github` folder from this bundle into the root of your local `cli-cjmaybe` repository. You should end up with:

```text
cli-cjmaybe/
└── .github/
    └── workflows/
        ├── ci.yml
        └── publish.yml
```

Commit and push them to `main`. The CI workflow runs on pushes to `main` and pull requests targeting `main`.

## 2. Verify package metadata

In `package.json`, add the repository field (or merge it with an existing `repository` field):

```json
"repository": {
  "type": "git",
  "url": "https://github.com/cjmaybe/cli-cjmaybe.git"
}
```

Your current dependencies (`chalk` 6 and `boxen` 9) require Node.js 22+, so update the `engines` value from `>=18` to `>=22`. Also update the README's Node requirement from 18+ to 22+.

Then run:

```bash
npm install --package-lock-only
npm ci
npm run fast
npm pack --dry-run
```

This also refreshes the lockfile metadata; the current package-lock root version is behind package.json.

## 3. Configure npm Trusted Publishing

After `publish.yml` exists on GitHub:

1. Open `https://www.npmjs.com/package/cjmaybe/access`.
2. In Trusted Publisher, choose **GitHub Actions**.
3. Enter organization/user: `cjmaybe`.
4. Enter repository: `cli-cjmaybe`.
5. Enter workflow filename: `publish.yml` (filename only, not `.github/workflows/publish.yml`).
6. Leave Environment name blank; this workflow does not use a GitHub Environment.
7. Under Allowed actions, allow direct `npm publish`. You do not need `npm dist-tag` for this setup.
8. Save the trusted publisher.

The configuration is immutable after creation, so double-check the owner, repo, workflow filename, and environment before saving. npm requires the first successful publish through this new trusted publisher within two days of creating it.

Do not create an `NPM_TOKEN` secret for this workflow. It uses OIDC (`id-token: write`) and does not need a long-lived npm token.

## 4. Publish future versions

The publish workflow runs only when a `v*` tag is pushed. To publish the next patch version after the current `1.2.3` release:

```bash
npm version patch
npm run fast
npm pack --dry-run
git push origin main --follow-tags
```

`npm version patch` updates `package.json` and `package-lock.json`, creates a version commit, and creates a `v1.2.4` tag. Pushing the branch and tag starts the GitHub Actions publish workflow. The workflow checks that the tag matches the package version before publishing.

For a minor or major release, use `npm version minor` or `npm version major` instead.

## 5. Recommended npm publishing access setting

After Trusted Publishing has completed its first successful publish, consider setting npm package Publishing access to **Require two-factor authentication and disallow bypass 2FA tokens**. npm documents that this option is compatible with trusted publishers. Do not remove or disable your account's authenticator-based 2FA.

## Workflows

- `ci.yml`: install, JavaScript syntax checks, non-interactive CLI smoke test, and `npm pack --dry-run` on pushes and pull requests.
- `publish.yml`: tag-based npm publishing through OIDC, with no stored npm token.
