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

## Branch `fix/suggestions-with-snapshot` (2026-11-27)

Follow-up to the live test of 2026-11-27 (`~/code/roughdraft-fork-tests/2026-11-27_live/`).

**Findings.** In controlled runs on a fresh copy of that test's `original.md` (real browser and jsdom), the fork saved Suggesting-mode typing as suggestions and a saved comment as a comment, the same as upstream `686919e`. The test file's plain-text edits match what Editing mode produces (the fork opens in Editing). Typing a comment without clicking its Save button loses the comment text in both builds. The fork did rewrite the whole list containing the commented bullet.

**Changes.**

1. An edited list is written item by item: items whose content and comments did not change are copied from the source. Indented lists and lists whose start number changed are still written whole.
2. A nested list is no longer preceded by a blank line, and under a numbered item it is indented to the item's content column (three spaces under `1. `), so it stays nested.
3. Edited blocks use the emphasis marker the document already uses (`*x*` or `_x_`), chosen by counting outside code and link targets; emphasis whose text contains that marker uses the other one.

**Tests added.** A copy of the live test's `original.md` is a fixture (`packages/app/test/fixtures/markdown/live-2026-11-27-original.md`). PageCard tests switch Editing to Suggesting and check a substitution, a deletion and an insertion, a comment on one list item, and an added bullet; serializer tests cover list items, markers, start numbers, nested lists and emphasis. The new tests fail on `a77afaf` and pass on this branch.

**Real browser check.** Built fork on its own port, fresh copy of `original.md`, driven through terminal-browser: switch to Suggesting, replace `build`, delete `flow`, insert `XYZ`, comment on `enhancement` and click Save, add a bullet after the Posture item, click I'm done. `diff` against the original: 6 changed or added lines, all in the edited paragraph, the commented bullet and the new bullet:

    3c3
    < How we outline, refine, and flow-review a chapter of *Opening Private Markets*. Derived from the Ch 5 (liquidity) and Ch 6 (valuation) build sessions, 2026-06-07. Repeat this for every remaining chapter.
    ---
    > How we outline, refine, and {--flow--}{id="s2" by="user" at="2026-11-27T19:04:14.767Z"}-review a chapter of *Opening Private Markets*. Derived from the Ch 5 (liquidity) and Ch 6 (valuation) {~~build~>awefawef~~}{id="s1" by="user" at="2026-11-27T19:04:13.181Z"} sessions, 2026-06-07. Repeat this for every remaining chapter{++XYZ++}{id="s3" by="user" at="2026-11-27T19:04:15.903Z"}.
    10c10
    < - **Two pitches** (the testable benefits): **return enhancement, diversification.** Market completeness is the *setting, not a pitch* (updated 2026-08-02; was listed as a third pitch). The **"push"** (institutions have it, it isn't fair) is *motivation, not a benefit* — keep both the setting and the push out of the benefit list.
    ---
    > - **Two pitches** (the testable benefits): **return** {==**enhancement**==}{>>This is a comment.<<}{id="c1" by="user" at="2026-11-27T19:04:17.744Z"}**, diversification.** Market completeness is the *setting, not a pitch* (updated 2026-08-02; was listed as a third pitch). The **"push"** (institutions have it, it isn't fair) is *motivation, not a benefit* — keep both the setting and the push out of the benefit list.
    15a16,17
    >   {++⁠Added a bullet++}{id="s4" by="user" at="2026-11-27T19:04:20.585Z"}
    >

**Review.** Codex and Gemini reviewed the diff. Fixed from their findings: indented lists, changed or zero start numbers, the blank-line rule inside fenced code, an emptied item, adding to a one-item list, emphasis containing the marker, and the marker detector's handling of code and links. Each has a test.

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

- `c97a1b6` fix(editor): address Codex and Gemini review of list and emphasis preservation
- `a165734` test: cases from the Codex and Gemini review of list and emphasis preservation
- `6eb9ec5` fix(editor): rewrite only the edited list item; keep nested lists and emphasis style
- `0aefbdb` test: reproduce the 2026-11-27 live test (suggestions, comment, list rewrite)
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
| @roughdraft/app | 225/225 passed | 265/265 passed |
| @roughdraft/server | 120/120 passed | 120/120 passed |

`pnpm test:smoke` (Playwright) was not run: its headless browser is not installed on this machine.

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

- A block that is edited is re-serialized in full, so formatting inside it can be normalized. Emphasis keeps the document's marker (`*word*` or `_word_`), and in a list only the edited items are re-serialized.
- A suggested new list item is written the way upstream writes it: a `{++…++}` paragraph inside the previous item.
- A comment typed into its box but not saved with the comment's Save button is written as an empty comment (`{>><<}`) and its text is lost (same as upstream).
- Documents with link reference definitions, an unclosed fence or CRLF line endings save through the full serializer.
- Blocks containing a comment or suggestion written without an id are re-serialized on every save, which adds the id.
- YAML endmatter entries without an anchor in the text are dropped on save (upstream behavior).
