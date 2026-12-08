# Agent Guidelines

## Your Role

- Implement the features described in `PRD.md`. Do not change `PRD.md` or this file.
- If something in the PRD is unclear, ask before writing code. Do not guess.

## Change Rules

- Only do what I ask in the current request. No refactoring, renaming, moving files, or rewriting unrelated code unless I explicitly ask for it.
- Keep changes minimal. Touch the fewest lines needed to complete the task.
- Keep code clean: no duplicated code, small functions with one responsibility, and clear names.
- Never use `any`, `as`, or `@ts-ignore`. If you think one is needed, ask first.
- Do not add a new dependency unless I approve it first.
- Do not add automated tests.

## Structure

- Leitner logic lives in `src/lib/leitner.ts` as pure functions. It must not import React.
- All LocalStorage access goes through one module, `src/lib/storage.ts`.
- Validate all data read from LocalStorage or from JSON files before using it.
- Keep UI components separate from business logic.

## Commands

- Install: `pnpm install`
- Dev server: `pnpm dev`
- Type check: `pnpm typecheck`
- Build: `pnpm build`
- Before every commit, `pnpm typecheck` and `pnpm build` must both pass.

## Commits

- Each commit is one task with a clear message in Persian, in imperative mood, for example `feat: اضافه کردن صفحه دک ها`.
- Forbidden messages: `update`, `fix`, `final`, `changes`.
- Never commit `node_modules`, `dist`, logs, or `.env` files.

## Forbidden

- Do not add features that are not in `PRD.md`.
- Do not change the Leitner interval table.
- Do not delete data or sample data without my permission.
- Do not add a backend or any network request.

## Common Mistakes

- **Timers:** every `useEffect` that starts a timer or interval must clean it up.
- **Double submit:** answer buttons must ignore repeated clicks while an answer is being saved.
- **Filters:** never store filtered results in the main state. Derive them from the full list.
- **JSON:** wrap `JSON.parse` in `try/catch` and validate the result before using it.
- **StrictMode:** effects run twice in development. The code must still behave correctly.