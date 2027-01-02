#!/usr/bin/env bash
# Answers what a program can of SKILL.md, for a clone whose default branch is checked out.
# Each is yes, NO, or ? where it couldn't tell. Exits with 1 after a NO, or else with 3 after a ?.
# Usage: check.sh <folder of a clone> <owner/name>     Needs bash 4, git, and gh that is signed in.
# It only reads, and runs nothing that is in the clone. It doesn't see who may pass by a rule on the default branch.
set -uo pipefail
cd "$1" || exit 2
repo=$2 owner=${2%%/*} no=0 unknown=0
say() {
    printf '%-4s %s\n' "$1" "$2"
    case $1 in NO) no=1 ;; '?') unknown=1 ;; esac
}
yes() { local what=$1; shift; if "$@" >/dev/null 2>&1; then say yes "$what"; else say NO "$what"; fi; }
api() { gh api "$1" --jq "$2" 2>/dev/null; }
# What GitHub says of it: yes, NO, or ? where it can't be read.
set_to() {
    local got
    if ! got=$(api "$2" "$3"); then say '?' "$1"; elif [[ $got == true ]]; then say yes "$1"; else say NO "$1"; fi
}
# Whether no workflow has the word, in whatever form the file is written. A comment that has it is a NO too.
without() { ! grep -rqw -- "$1" .github/workflows; }

main=$(api "repos/$repo" .default_branch) || { echo "$repo can't be read" >&2; exit 2; }
tip=$(api "repos/$repo/commits/$main" .sha)
if [[ $(git rev-parse HEAD) != "$tip" ]]; then
    echo "This is $(git rev-parse --short HEAD), and not the newest commit of $main, ${tip::7}: what is said of files is of this one."
fi

echo "Before the repository is public"
closed= unread=
links=$(
    git grep -iohE "github(usercontent)?\.com[/:]$owner/[A-Za-z0-9._-]+" | sed -E 's/.*com[/:]//I'
    # An action is named without the rest of its address.
    git grep -iohE "uses:[[:space:]]*['\"]?$owner/[A-Za-z0-9._-]+" -- .github | sed -E "s/.*[[:space:]:'\"]($owner)/\\1/I"
)
for link in $(sed -E 's/\.git$//I; s/\.$//' <<<"$links" | sort -fu); do
    [[ ${link,,} != "${repo,,}" ]] || continue
    if seen=$(gh api "repos/$link" --jq .visibility 2>&1); then
        [[ $seen == public ]] || closed+=" $link"
    elif [[ $seen == *"HTTP 404"* ]]; then closed+=" $link"
    else unread+=" $link"; fi
done
what="every repository of the owner's that the files link to is public"
if [[ -n $closed ]]; then say NO "$what, but not:$closed"
elif [[ -n $unread ]]; then say '?' "$what; couldn't read:$unread"
else say yes "$what"; fi
yes "the repository has a LICENSE" test -s LICENSE
if grep -qs 'Business Source License' LICENSE; then
    yes "LICENSE names this repository" grep -qF "github.com/$repo)" LICENSE
    yes "NOTICE and COMMERCIAL-TERMS.md are there" test -s NOTICE -a -s COMMERCIAL-TERMS.md
    if [[ -f ci/spdx.sh ]]; then say '?' "each source file has its identifier: read ci/spdx.sh, and run it if it only reads"
    else say '?' "each source file has its identifier: there is no ci/spdx.sh"; fi
fi
set_to "every check on the newest commit of $main passed" "repos/$repo/commits/$tip/check-runs?per_page=100" \
    '.total_count <= 100 and any(.check_runs[]; .conclusion == "success") and all(.check_runs[]; .conclusion == "success" or .conclusion == "skipped" or .conclusion == "neutral")'
set_to "no status on it says otherwise" "repos/$repo/commits/$tip/status" '.total_count == 0 or .state == "success"'
if [[ -d .github/workflows ]]; then
    for word in pull_request_target workflow_run self-hosted; do yes "no workflow has $word" without "$word"; done
fi

echo "Soon after"
yes "the README links to where a weakness is reported privately" grep -qiF "github.com/$repo/security/advisories/new" README.md
set_to "private reporting is on" "repos/$repo/private-vulnerability-reporting" .enabled
set_to "the repository has a description" "repos/$repo" '(.description // "") != ""'
set_to "every release, of the newest 100, is marked as a prerelease" "repos/$repo/releases?per_page=100" 'all(.[]; .prerelease)'
# Rules are in rulesets, or in the older branch protection, which answers 404 where there is none, and counts only where it holds for admins too.
rules=$(api "repos/$repo/rules/branches/$main" '.[]
    | select(.type != "required_status_checks" or (.parameters.required_status_checks | length > 0)) | .type'); read=$?
old=$(gh api "repos/$repo/branches/$main/protection" --jq 'select(.enforce_admins.enabled) |
    (select(.allow_deletions.enabled == false) | "deletion"),
    (select(.allow_force_pushes.enabled == false) | "non_fast_forward"),
    (select(.required_pull_request_reviews) | "pull_request"),
    (select(.required_status_checks | ((.checks // []) + (.contexts // [])) | length > 0) | "required_status_checks")' 2>&1) || { [[ $old == *"not protected"* ]] || read=1; old=; }
for rule in "deletion:refuses to be deleted" "non_fast_forward:refuses force pushes" \
    "pull_request:takes changes by pull request" "required_status_checks:takes changes only once checks have passed"; do
    if grep -qx "${rule%%:*}" <<<"$rules"$'\n'"$old"; then say yes "$main ${rule#*:}"
    elif ((read)); then say '?' "$main ${rule#*:}"; else say NO "$main ${rule#*:}"; fi
done
set_to "only collaborators can open a pull request" "repos/$repo" '.pull_request_creation_policy == "collaborators_only"'
if ((no)); then exit 1; elif ((unknown)); then exit 3; fi
