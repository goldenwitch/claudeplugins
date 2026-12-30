#!/usr/bin/env bash
# Answers the questions of SKILL.md that a program can, for a clone: yes, NO or ? (couldn't tell).
# Usage: check.sh <folder of a clone> <owner/name>     Needs git, gh and jq.
set -uo pipefail
cd "$1" || exit 2
repo=$2 owner=${2%%/*} bad=0
say() { printf '%-4s %s\n' "$1" "$2"; if [[ $1 == NO ]]; then bad=1; fi; }
yes() { local what=$1; shift; if "$@" >/dev/null 2>&1; then say yes "$what"; else say NO "$what"; fi; }
api() { gh api "$1" --jq "$2" 2>/dev/null; }
# A setting: yes, NO, or ? where it can't be read.
set_to() { local got; if got=$(api "$2" "$3"); then [[ $got == "$4" ]] && say yes "$1" || say NO "$1"; else say '?' "$1"; fi; }
flows() { cat .github/workflows/*.yml .github/workflows/*.yaml 2>/dev/null; }

echo "Before it is public"
closed=
for link in $(git grep -ohE "github\.com/$owner/[A-Za-z0-9._-]+" | sed 's/.*com\///; s/\.git$//; s/\.$//' | sort -u); do
    [[ $link == "$repo" || $(api "repos/$link" .visibility) == public ]] || closed+=" $link"
done
[[ -z $closed ]] && say yes "every repository of ours that is linked is public" || say NO "links to what isn't public:$closed"
yes "LICENSE names this repository" grep -q "github.com/$repo)" LICENSE
yes "NOTICE and COMMERCIAL-TERMS.md are there" test -s NOTICE -a -s COMMERCIAL-TERMS.md
yes "every source file has its licence" bash ci/spdx.sh
no_target() { ! flows | grep -q pull_request_target; }
no_secrets() { ! grep -lE '^ *pull_request' .github/workflows/* | xargs -r grep -l 'secrets\.'; }
yes "no workflow uses pull_request_target" no_target
yes "a workflow that a pull request starts uses no secrets" no_secrets
yes "each workflow states its permissions" bash -c '! grep -L "^permissions:" .github/workflows/* | grep .'
set_to "the last run on the default branch passed" "repos/$repo/actions/runs?branch=$(api "repos/$repo" .default_branch)&status=completed&per_page=1" '.workflow_runs[0].conclusion' success

echo "Soon after"
yes "the README says how to report a weakness" grep -q 'security/advisories/new' README.md
set_to "it has a description" "repos/$repo" '(.description // "") != ""' true
set_to "weaknesses can be reported privately" "repos/$repo/private-vulnerability-reporting" .enabled true
set_to "it is marked as a prerelease" "repos/$repo/releases?per_page=1" '.[0].prerelease // false' true
rules=$(api "repos/$repo/rules/branches/$(api "repos/$repo" .default_branch)" '[.[].type]|join(" ")')
[[ $(api "repos/$repo/branches/main/protection" '.required_status_checks.contexts|length') -gt 0 ]] 2>/dev/null &&
    rules="deletion non_fast_forward pull_request required_status_checks"
for rule in deletion non_fast_forward pull_request required_status_checks; do
    [[ " $rules " == *" $rule "* ]] && say yes "main has the rule $rule" || say NO "main has the rule $rule"
done
exit $bad
