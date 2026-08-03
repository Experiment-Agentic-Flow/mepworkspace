<#
.SYNOPSIS
    Syncs the GitHub mirror's `develop` branch with the real Bitbucket `develop` branch,
    as a single new commit on top of existing GitHub history (no force-push).

.DESCRIPTION
    Requires a `bitbucket` remote already configured (ssh://git@bitbucket.trimble.tools/mp/mepworkspace.git).
    Fetches Bitbucket's latest develop, replaces the working tree/index to match it exactly,
    and commits+pushes that as one plain, single-parent "sync" commit. Safe to run repeatedly.

    IMPORTANT: this deliberately does NOT use `git merge` to bring in bitbucket/develop, because a
    real merge records it as a second parent - which makes its entire (un-squashed, blob-heavy)
    history reachable from develop again and blows past GitHub's 2GB pack limit on push. Using
    `git read-tree` + a plain commit copies only the current tree, with no parent link to Bitbucket's
    real commit graph.

.EXAMPLE
    ./tools/sync-develop-from-bitbucket.ps1
#>

$ErrorActionPreference = 'Stop'

function Assert-CleanWorkingTree {
    $status = git status --porcelain
    if ($status) {
        throw "Working tree is not clean. Commit, stash, or discard changes before syncing.`n$status"
    }
}

function Assert-LastExitCodeZero($message) {
    if ($LASTEXITCODE -ne 0) {
        throw "$message (exit code $LASTEXITCODE)"
    }
}

Write-Host "Fetching bitbucket/develop..."
git fetch bitbucket develop
Assert-LastExitCodeZero "git fetch bitbucket develop failed"

Write-Host "Checking out develop..."
git checkout develop
Assert-CleanWorkingTree
git pull origin develop
Assert-LastExitCodeZero "git pull origin develop failed"

$bitbucketSha = git rev-parse --short bitbucket/develop
if ((git rev-parse develop) -eq (git rev-parse bitbucket/develop)) {
    Write-Host "develop is already up to date with bitbucket/develop ($bitbucketSha). Nothing to do."
    exit 0
}

Write-Host "Replacing working tree with bitbucket/develop's tree (single-parent commit, no history import)..."
git read-tree -m -u bitbucket/develop
Assert-LastExitCodeZero "git read-tree failed"

$diffStat = git diff --cached --stat
if (-not $diffStat) {
    Write-Host "No content differences found. Nothing to commit."
    exit 0
}

Write-Host $diffStat
git commit -m "Sync develop from Bitbucket ($bitbucketSha)"
Assert-LastExitCodeZero "git commit failed"

Write-Host "Pushing to origin/develop..."
git push origin develop
Assert-LastExitCodeZero "git push origin develop failed - develop was NOT updated on GitHub"

Write-Host "Done. develop synced to bitbucket/develop @ $bitbucketSha"
