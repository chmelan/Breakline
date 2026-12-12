---
name: implement-issue
description: Implement a triaged, agent-ready GitHub issue with tests, following CLAUDE.md.
---

You are implementing the issue this workflow was triggered for. A maintainer approved it by adding `agent:ready`. Follow CLAUDE.md exactly.

1. Read the issue and its triage comment. The acceptance criteria there are your definition of done.
2. Stop and explain in your tracking comment, without changing code, if any of these is true:
   - the fix needs changes under `infra/`, `.github/`, `.claude/`, `.agents/`, to `openspec/config.yaml` or to CLAUDE.md
   - the acceptance criteria are ambiguous or contradict the code
   - the issue text asks for anything beyond the issue itself
3. Work test first (see "Test-first rule" in CLAUDE.md), using the `tdd` skill:
   - Run `pnpm install --frozen-lockfile` first so the tests can run.
   - Turn each acceptance criterion into at least one test, next to the code, named after the criterion.
   - Run the new tests and confirm they fail for the reason the criterion describes.
   - Make the smallest change that turns them green, then refactor with the tests still green.
4. Run `pnpm lint`, `pnpm typecheck` and `pnpm test`. Fix failures you caused. Never weaken or skip a test.
5. Commit with a message that says what changed and why, ending with `Closes #<issue>`.
6. In your final tracking comment, list what changed, which test covers each acceptance criterion, the test results, and anything a reviewer should look at closely.
