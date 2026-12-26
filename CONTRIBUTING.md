# Contributing

All contributions are welcome, even without prior discussion. In the event of
the later, please make sure to create a very clear and summarized _pull
request_.

## Pull Request Process

Make use of the _pull request template_ if you don't know where to start.

1. Let's try to follow the versioning scheme of [SemVer][1].

2. Update the relevant docs whenever necessary, e.g. _README.md_.

3. When introducing breaking changes, make a _very good_ case for it.

4. Write unit/functional tests, if possible.

5. After you change a `uses:` line in a workflow, run [`gh actions-lock`][3] and
   commit `.github/workflows/actions.lock`. Use a full version tag, such as
   `actions/checkout@v7.0.1`.

## Release

The release tag is the only source of the version. On `main`, the version in
`package.json` stays at `0.0.0-development`.

1. Create a GitHub release on `main` with a tag such as `v1.2.3` and publish it.
   A tag on another branch fails the workflow.

2. The `Publish` workflow runs the tests on the tagged commit, sets the version
   from the tag, builds and publishes to npm. A pre-release gets the npm tag
   `next`, a release gets `latest`.

3. Check the workflow run and the version on npm.

## Code of conduct

Respect the community and follow the guidelines in the [code of conduct][2].

[1]: http://semver.org/
[2]: ./CODE_OF_CONDUCT.md
[3]: https://github.com/github/gh-actions-lock
