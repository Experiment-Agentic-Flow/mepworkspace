<#
.SYNOPSIS
    Syncs the GitHub mirror's `develop` branch with the real Bitbucket `develop` branch,
    as a single new commit on top of existing GitHub history (no force-push).

.DESCRIPTION
    Requires a `bitbucket` remote already configured (ssh://git@bitbucket.trimble.tools/mp/mepworkspace.git).
    Fetches Bitbucket's latest develop, replaces the working tree/index to match it exactly,
    and commits+pushes that as one "sync" commit. Safe to run repeatedly.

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

Write-Host "Fetching bitbucket/develop..."
git fetch bitbucket

Write-Host "Checking out develop..."
git checkout develop
Assert-CleanWorkingTree
git pull origin develop

$bitbucketSha = git rev-parse --short bitbucket/develop
$mergeBase = git merge-base develop bitbucket/develop 2>$null
if ($mergeBase -eq (git rev-parse bitbucket/develop)) {
    Write-Host "develop is already up to date with bitbucket/develop ($bitbucketSha). Nothing to do."
    exit 0
}

Write-Host "Merging bitbucket/develop tree into develop (as a new commit, no force-push required)..."
git merge --allow-unrelated-histories -s ours --no-commit bitbucket/develop
git read-tree -m -u bitbucket/develop

$diffStat = git diff --cached --stat
if (-not $diffStat) {
    Write-Host "No content differences found. Aborting merge."
    git merge --abort
    exit 0
}

Write-Host $diffStat
git commit -m "Sync develop from Bitbucket ($bitbucketSha)"

Write-Host "Pushing to origin/develop..."
git push origin develop

Write-Host "Done. develop synced to bitbucket/develop @ $bitbucketSha"
