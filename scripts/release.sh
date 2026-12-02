#!/usr/bin/env bash
# Prepare a release: write the version in package.json and package-lock.json.
# The deploy job builds the tagged commit, so the site shows this version.
# Called by semantic-release (prepareCmd) with the next version.
# Usage: scripts/release.sh <version>
set -euo pipefail

version="${1:?usage: scripts/release.sh <version>}"
npm version "${version}" --no-git-tag-version --allow-same-version
