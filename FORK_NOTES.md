# Fork notes: `fix/preserve-markdown-on-save`

Branch of `Lex-Inc/roughdraft` at `686919e` (0.1.10). Generated 2026-11-27.

## What changed

1. **Untouched blocks are written back byte-for-byte.** On open, each top-level block's exact source text and the text between blocks is recorded (`packages/app/src/critic-markup/source-snapshot.ts`). On save, blocks whose editor content and anchored comments are unchanged are copied from the source; only edited or new blocks go through Turndown. Blocks are matched by content alignment, not position. The snapshot is not used (save falls back to full serialization) for documents with link reference definitions, an unclosed code fence, or CRLF line endings, or when the block-by-block parse disagrees with the whole-document parse.
2. **Opening a document does not save it.** The editor skips autosave for transactions that do not change the document.
3. **Blank lines around headings are kept** (issue #98). `normalizeBlockSpacing` no longer deletes them, and it no longer touches blank lines inside fenced code.
4. **`---` stays `---`** instead of becoming `* * *`.
5. **List items** no longer gain whitespace-only lines, and a list item with two paragraphs stays two paragraphs.
6. **Code blocks with comments or suggestions** keep their line breaks and are written without Markdown escaping (issue #125).
7. **Default mode is Editing** instead of Suggesting.
8. **"Close window"** after the review handoff replaces the tab with `about:blank` instead of calling `window.close()`.
9. **`pnpm-workspace.yaml`** declares the build-script permissions pnpm 11 needs (it ignores the `pnpm` field in `package.json`).

## Sources

| Change | Source |
|---|---|
| No save on open; `hr: "---"` | aakashd/roughdraft `de47ffd` (cherry-picked as is) |
| Source snapshot | augustoesquivelmasciotta/roughdraft `164258a`, file `source-snapshot.ts` only, with fixes; wiring in `critic-markup/index.ts` and `PageCard.tsx` written here |
| Heading blank lines | idea from joshlivsafe/roughdraft `1ab10c1`; fence-aware version written here |
| List indentation | intent of joshlivsafe/roughdraft `3768da2`, without its collapse of multi-paragraph items |
| Code-block serialization, default mode, Close window, pnpm config | written here |

Not adopted: aakashd `ec3b2ec` (block matching by position could put an edit in the wrong block) and joshlivsafe's table-padding regex.

## Commits

- `a6d1435` fix(editor): address Codex and Gemini review of source preservation
- `45404d4` fix(editor): copy the source text between two untouched neighbouring blocks
- `5a34dd6` chore: undo unrelated import reordering from a biome assist pass
- `907b630` fix(editor): write untouched blocks back byte-for-byte on save
- `36c5afc` fix(markdown): keep heading blank lines, fenced blank lines and list paragraphs
- `f7bae67` feat(app): open in Editing mode; Close window blanks the tab
- `22855ad` fix(editor): stop opening a document from rewriting it on disk
- `4867ce5` chore: pnpm 11 build-script approvals in pnpm-workspace.yaml

## Test results

`pnpm check` (lint, selector check, tests, build). Counts read from the test output.

| Package | Upstream `686919e` | This branch |
|---|---|---|
| @roughdraft/rfm | 29/29 passed | 29/29 passed |
| @roughdraft/app | 225/225 passed | 250/250 passed |
| @roughdraft/server | 120/120 passed | 120/120 passed |

`pnpm test:smoke` (Playwright) was not run.

## Round trip on copies of real documents

Five Markdown files from `~/Dropbox/projects` (headings, tables, `---`, lists, CriticMarkup, code fences), loaded into the real editor component under jsdom. "Open" waits past the autosave delay with no edit; "edit" appends ` Edited.` to one paragraph. Numbers are changed lines from `diff` against the original.

| Document | Upstream: saves on open | Upstream: lines changed by edit | Fork: saves on open | Fork: lines changed by open | Fork: lines changed by edit |
|---|---|---|---|---|---|
| Teampage_Workflow_Summary.md | 0 | 2 | 0 | 0 | 2 |
| _Chapter_Build_Workflow.md | 0 | 135 | 0 | 0 | 2 |
| ch8_outline_working_2026-06-09.md | 0 | 24 | 0 | 0 | 2 |
| ch9_outline_v10_2026-06-17.md | 0 | 8 | 0 | 0 | 8 |
| ch9_structure_skeleton_v2_2026-06-09.md | 0 | 2 | 0 | 0 | 2 |

Under jsdom, upstream does not save on open; the real browser check below shows that it does. A one-line edit changes two diff lines (old and new). In `ch9_outline_v10_2026-06-17.md` both builds also delete two YAML endmatter entries (`c15`, `c17`) whose anchors are no longer in the text; this is upstream behavior and is not changed here.

## Real browser check

Built servers run on separate ports and state directories, pages opened in terminal-browser.

- Upstream build, open `_Chapter_Build_Workflow.md` and wait, no edit: 135 lines changed on disk.
- This branch, same file, open and wait: file unchanged (checksum); then type ` Edited in browser.` into one paragraph: 2 lines changed.
- This branch, `ch8_outline_working_2026-06-09.md`, add a comment through the comment UI: 2 lines changed.

## Known limits

- A block that is edited is re-serialized in full, so formatting inside it is normalized (for example `*word*` becomes `_word_`).
- Documents with link reference definitions, an unclosed fence or CRLF line endings save through the full serializer.
- Blocks containing a comment or suggestion written without an id are re-serialized on every save, which adds the id.
- YAML endmatter entries without an anchor in the text are dropped on save (upstream behavior).
