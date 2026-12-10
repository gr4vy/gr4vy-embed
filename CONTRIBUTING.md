# Contributing

To get started with this project, follow these steps.

## Preparation

To get started, clone the project and install the required dependencies. This
project relies on the `pnpm` package manager. Additionally this is a monorepo
that depends on `pnpm` workspaces to manage multiple packages

```sh
git clone git@github.com:gr4vy/embed.git
cd embed
corepack enable
pnpm run setup
```

## Development Server

To run the local development server for all projects run the following command
at the root of the project.

```sh
pnpm run dev
```

This will open a development preview of Gr4vy Embed and the React component.

> **Note:** By default `pnpm run dev` will open on http://localhost:8081/ yet you
> will not see anything. The reason for this is that this page expects the
> Embed UI to be running on http://localhost:8080/. Please see the [Embed
> UI](https://github.com/gr4vy/embed-ui) project for more details.

## Accessibility

This project follows EAA compliance requirements, implementing [WCAG 2.1](https://www.w3.org/TR/WCAG21/) Level AA and [EN 301-549](https://www.etsi.org/deliver/etsi_en/301500_301599/301549/03.02.01_60/en_301549v030201p.pdf) standards.
For detailed accessibility guidelines, see our [Web Accessibility](https://gr4vy.atlassian.net/wiki/spaces/GB/pages/1410727952/Web+Accessibility) documentation and [Frontend Coding Standards - Accessibility](https://gr4vy.atlassian.net/wiki/spaces/GB/pages/253657097/Frontend+Coding+Standards)

### Developer Guidelines

- Use semantic HTML where possible
- Ensure sufficient color contrast (4.5:1 minimum)
- Provide keyboard navigation support
- Include proper ARIA labels when needed
- Test with screen readers during development

## Local testing and linting

Tests and linting are provided by a mix of `jest`, `eslint` and `prettier`.

```sh
pnpm run lint
pnpm run test
```

> **Note:** We try to keep a coverage of a 100%. Run the `pnpm run test` command to
> see more details on our current coverage level. Missed lines can be explored
> by opening the `coverage/index.html` file after a test has been run.

## Releasing

[release-please](https://github.com/googleapis/release-please) manages versions and the changelog, through the Release workflow (`.github/workflows/release.yml`). Merging to `main` never publishes to npm on its own: release-please keeps a release PR open with the next version and changelog, merging that PR stages both packages on npm, and they go live only after an npm package owner approves them.

`@gr4vy/embed` and `@gr4vy/embed-react` always release together, with the same version.

### PR titles

PRs are squash-merged, so the PR title becomes the commit message and the changelog line. The required `pr-title` check enforces [Conventional Commits](https://www.conventionalcommits.org/): `type(scope): description`, scope optional. Write it for package users, without ticket numbers.

Only these types release, and only when the PR changes `packages/embed` or `packages/embed-react`:

| PR title                                             | Version bump                |
| ---------------------------------------------------- | --------------------------- |
| `feat(embed): add a locale option`                   | minor, e.g. 2.44.1 → 2.45.0 |
| `fix: …`, `perf: …` or `revert: …`                   | patch, e.g. 2.44.1 → 2.44.2 |
| `feat!: drop the legacy option` (`!` after any type) | major, e.g. 2.44.1 → 3.0.0  |

When a release includes several PRs, the biggest bump wins. Other types (`chore`, `ci`, `docs`, `test`, `refactor`, `build`, `style`) don't release.

To ship a dependency update, title it `fix(deps):` and raise the range in that package's `package.json`. The lockfile isn't published, so lockfile-only changes never release. Renovate titles its PRs `chore(deps):`, so retitle one that needs to ship.

The old `auto` labels (`release`, `patch`, `minor`, `major`) and `## Release Notes` sections are ignored.

Merged a PR with the wrong title? Add the corrected title to the merged PR's description in an override block. The release PR picks it up on the next merge to `main`.

```
BEGIN_COMMIT_OVERRIDE
fix: the corrected title
END_COMMIT_OVERRIDE
```

### Merging the release PR

release-please opens the release PR as `chore(main): release X.Y.Z` and updates it after each merge to `main`. Like any PR, it needs an approval and green checks. Check the version and the `CHANGELOG.md` entry, then merge it. The Release workflow then:

1. tags `vX.Y.Z` and creates a draft GitHub Release
2. stages both packages on npm
3. publishes the GitHub Release
4. comments on the release PR, asking an npm package owner to approve

### Approving on npm

Staging uploads a version to npm without making it installable. It goes live when a package owner approves it with 2FA. `npm owner ls @gr4vy/embed` lists the owners. The comment on the release PR is the only notice, so ping an owner there if nobody picks it up.

1. Run `npm stage list @gr4vy/embed` and `npm stage list @gr4vy/embed-react` until the new version shows `status: staged`, not `validating`. This usually takes a few minutes.
2. On npmjs.com, approve the newest staged version of `@gr4vy/embed` first, then of `@gr4vy/embed-react`, which depends on it.
3. Reject any older staged versions. Approving an older one moves `latest` back.
4. Check both are live: `npm view @gr4vy/embed dist-tags` and `npm view @gr4vy/embed-react dist-tags` show the new version as `latest`.

### If a release fails

- **Outage or flaky step:** use "Re-run failed jobs" on the Release run. A re-run doesn't stage a version twice.
- **Bug in the Release workflow:** a re-run uses the workflow from the release commit, so it fails the same way. Fix the workflow in a PR, then do these three steps together:
  1. A repo admin deletes the draft release and its tag: `gh release delete vX.Y.Z --cleanup-tag --yes`.
  2. Change the release PR's label from `autorelease: tagged` to `autorelease: pending`.
  3. Merge the fix. On every push to `main`, release-please releases any merged release PR labelled `autorelease: pending`, so this merge retries X.Y.Z with the fixed workflow, even though the fix itself is a `ci:` change.

  Any other merge to `main` between steps 2 and 3 would retry with the broken workflow and fail again.
