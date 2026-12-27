# Contributing

All contributions are welcome. You do not need to discuss a change first, but
then describe it clearly in the pull request.

## Development

Use the Node.js version in `.nvmrc` and the pnpm version in `package.json`.

```sh
pnpm install
pnpm start
```

The example opens at `http://localhost:3000/`.

## Pull requests

1. Add tests for your change, if possible.

2. Update the docs that your change affects, such as `README.md`.

3. Avoid breaking changes. If you need one, explain why. Versions follow
   [SemVer][1].

4. Run `pnpm check`. It runs the same checks as CI, in this order:

   ```sh
   pnpm lint        # oxlint; pnpm lint:fix fixes what it can
   pnpm pretty      # oxfmt; pnpm pretty:fix formats every file
   pnpm type-check
   pnpm test
   pnpm prd         # builds the library, its types and the example
   ```

5. After you change a `uses:` line in a workflow, run [`gh actions-lock`][3] and
   commit `.github/workflows/actions.lock`. Use a full version tag, such as
   `actions/checkout@v7.0.1`.

`pnpm-workspace.yaml` makes pnpm reject a version that is less than 1 day old,
or that has weaker proof of origin than an earlier version.

## Release

The release tag is the only source of the version. On `main`, the version in
`package.json` stays at `0.0.0-development`.

1. Create a GitHub release on `main` with a tag such as `v1.2.3`. Describe the
   changes in the release notes, then publish it. A tag on another branch fails
   the workflow.

2. The `Publish` workflow runs the tests on the tagged commit. Then its `build`
   job sets the version from the tag, builds and packs the package. Its
   `publish` job stages that package on npm, where nobody can install it yet. It
   uses the `npm` environment, which only `v*` tags can use, and runs no code
   from the repository. A pre-release gets the npm tag `next`, a release gets
   `latest`.

3. Open the **Staged Packages** tab on npmjs.com, check the version and approve
   it with two-factor authentication (2FA). npm publishes it then. A workflow
   can't approve a version, so a stolen GitHub token can't publish one.

4. Check the version on npm.

## Code of conduct

Follow the [code of conduct][2].

[1]: https://semver.org/
[2]: https://github.com/joaocarmo/.github/blob/main/CODE_OF_CONDUCT.md
[3]: https://github.com/github/gh-actions-lock
