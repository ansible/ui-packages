# Package release ownership

Each package has one release status. The previously published UI packages keep
their current versions and release history, but this repository does not plan
future releases for them. Packages added later use Changesets for versioning.
Keep the sets below disjoint and assign a package before merging its directory.

| Package                          | Release owner | Version and release behavior                                      |
| -------------------------------- | ------------- | ----------------------------------------------------------------- |
| `@ansible/ui-plugin-loader`      | None          | Keep the published package and changelog; no future release       |
| `@ansible/ui-plugin-pf5`         | None          | Keep the published package and changelog; no future release       |
| `@ansible/ui-plugin-sdk`         | None          | Keep the published package and changelog; no future release       |
| `@ansible/eslint-plugin`         | Changesets    | Version PR on `main`; publish to npm when that PR merges          |
| `@ansible/md-link-lint`          | Changesets    | Version PR on `main`; publish to npm when that PR merges          |
| `@ansible/ui-plugin-example-pf5` | None          | Example workspace; not published                                  |

Nx remains the task runner for workspace scripts and affected CI. Its release
configuration and the old publish workflow are removed. Existing npm packages,
package manifests, changelogs, and GitHub releases remain in place; this change
does not unpublish or rewrite them.

## Changesets version and publish

Changesets ignores the existing UI packages and the example workspace in
`.changeset/config.json`. It is configured for public, independent versions on
`main`, with patch updates to internal dependency ranges.

The [Changesets workflow](.github/workflows/changesets.yml) runs on every push
to `main`. It selects one of two modes:

1. **Version** — Pending changeset files exist on `main`. The workflow opens or
   updates a pull request titled `chore(release): version packages` that bumps
   package versions and updates changelogs. Review and merge that pull request
   when the release is ready.
2. **Publish** — `main` reflects a merged version pull request and no pending
   changesets remain. The workflow builds and tests packages, packs release
   artifacts, publishes to the public npm registry, pushes git tags, and creates
   GitHub Releases for the published packages.

Publishing uses [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers)
(OIDC from GitHub Actions), not a long-lived `NPM_TOKEN`. Configure a trusted
publisher on npm for each Changesets-owned package before its first automated
release. The publish job requires npm 11.5.1 or newer. See the [Changesets
automating guide](https://changesets.dev/guide/automating#trusted-publishing)
for registry setup and workflow details.

After a successful publish, the workflow notifies Slack with the published
package versions and a link to the workflow run. Maintain `SLACK_WEBHOOK_URL` as
a repository Actions secret; see [CONTRIBUTING.md](CONTRIBUTING.md#changesets).

The version job needs GitHub Actions permission to create pull requests. It uses
the GitHub API to create version commits, which receive a verified GitHub
signature.

Before adding any package directory, assign it to exactly one row in this
table. Keep the Changesets ignore list aligned with the no-release packages.
Add a changeset for every version-worthy change to a Changesets-owned package.
Conventional Commit messages remain the repository commit format, but do not
schedule package releases.
