#!/bin/bash
# Runs when Claude thinks it is finished. If the checks fail, Claude is sent back once with the errors.
cd "$CLAUDE_PROJECT_DIR" || exit 0
grep -Eq '"stop_hook_active": *true' && exit 0       # already sent back once: let it stop and explain
[ -z "$(git status --porcelain)" ] && exit 0         # nothing changed, so nothing to check
output=$(pnpm check 2>&1) && exit 0
echo "pnpm check failed. Fix this before finishing:" >&2
echo "$output" | tail -40 >&2
exit 2
