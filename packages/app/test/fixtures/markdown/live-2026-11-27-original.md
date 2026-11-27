# Chapter-Build Workflow (Handoff)

How we outline, refine, and flow-review a chapter of *Opening Private Markets*. Derived from the Ch 5 (liquidity) and Ch 6 (valuation) build sessions, 2026-06-07. Repeat this for every remaining chapter.

---

## 1. The fixed frameworks (the yardstick every chapter uses)

- **Trilemma:** every retail product must solve **Entry, Exit, Preservation** at once. Entry/Exit are universal; Preservation asks whether solving them breaks the benefit.
- **Two pitches** (the testable benefits): **return enhancement, diversification.** Market completeness is the *setting, not a pitch* (updated 2026-08-02; was listed as a third pitch). The **"push"** (institutions have it, it isn't fair) is *motivation, not a benefit* — keep both the setting and the push out of the benefit list.
- **Three Preservation channels:** **economic / strategy / incentive** = **money / method / motivation.** Introduced in Ch 4; each Part 2 chapter *leads* with one; **economic is the running thread** through all of them.
  - Through-line so far: Ch 5 leads **strategy**; Ch 6 leads **economic-as-measurement + incentive**; Ch 7 leads **incentive**.
- **Reader = the retirement-plan CIO / fiduciary** deciding menu/TDF inclusion under regulatory + peer pressure. Plain practitioner language. Academic depth goes in endnotes.
- **Posture:** skeptical by default, but **never "set up to fail"** (every problem carries an honest escape hatch + conditions), and never so soft it becomes the industry's useful idiot.

---

## 2. The per-chapter template (beats, in order)

**Setup block (the header):**
1. **Question** — the chapter's one solvable question.
2. **Punchline** — the verdict in 2-3 sentences.
3. **Solution / mechanism** — plain "what the industry actually provides," no jargon. Add **"what this settles / what it leaves for later"** (the handoffs to other chapters).
4. **Preservation at risk** — names which **pitch** it endangers and through which **channel**.

**Body:**
5. **Open with a person/case** (John), then the evidence cases behind it.
6. **Benchmark** — how it works when it works (public markets, or institutions).
7. **Recall prior chapters** (Ch 2 gap, Ch 4 investor constraints).
8. **What the industry provides** — the menu/spectrum, ranked on the axis that matters.
9. **Where it hits Preservation** — the three channels, each **tagged with the pitch it threatens**.
10. **Escape hatch + "what we have to believe"** — the conditions under which it survives.
11. **Reader checklist** — red flags / what to ask / what a good answer looks like.
12. **Transition** — hand to the next chapter.

---

## 3. The step-by-step process (per chapter)

1. **Place the chapter in the arc.** Which Entry/Exit component it covers, which Preservation channel it leads with, what it hands to the next chapter.
2. **Draft the Setup block.** Claude proposes Question / Punchline / Solution / Preservation-at-risk; author reacts. Keep the Solution slot plain (what the industry provides), no academic jargon.
3. **Author / refine the preamble.** Author writes; Claude refines (invoke `academic-writing` + `humanizer` first). Research terminology and specific claims via **Perplexity + Gemini**; verify against the References DB or a primary source. **Never fabricate** a number, name, or framework.
4. **Flesh the body beats** following the template.
5. **Iterate in RoughDraft** (see §5). Claude writes a working `.md` in `draft/`, adds suggested edits as CriticMarkup, opens it in a cmux right split; author marks up and clicks "I'm done"; Claude reads the round and refines. Repeat until clean.
6. **Capture assumptions.** Log new load-bearing beliefs to the **Things We Have to Believe** Notion register; route stray ideas to the Chapter idea queue.
7. **Convert the finished working `.md` to Word** (added 2026-08-09, standard closing step once the bench is complete and Pangram is clean): `md-to-docx` skill on `draft/chN_working.md` → `draft/Chapter_N_<date>.docx` (pandoc + reference doc + table borders), then verify completeness (word-count ratio vs the md and spot-probe phrases). The author merges that docx into the main manuscript himself.
8. **Move the finalized chapter into the ACTIVE docx** (the canonical master outline).
9. **Chapter-complete context update (added 2026-08-09).** Once the author confirms the chapter is merged into the manuscript docx: (a) rewrite §8 "Current state" below — which chapters are in the manuscript, where the chapter's working master and audit-trail files live, and every open item (TBDs, deferred passes, coverage gaps); (b) close the chapter's completed session tasks (on the author's say-so); (c) log any new load-bearing beliefs the chapter created to the Things We Have to Believe register (step 6 catch-up); (d) before starting the NEXT chapter, regenerate a fresh manuscript export (pandoc, track-changes=accept, from the Draft 1 manuscript docx) so the next chapter's build is grounded in the real current text of its predecessors, not summaries or stale snapshots; (e) **next-outline update (revised 2026-08-09 after the Ch 5 test run)**: run the delta review as a SIMULTANEOUS dual pass — Claude and Codex (via `codex-split`) on identical inputs (the chapter extracted from the fresh manuscript export + the next chapter's section of the ACTIVE outline export), each hunting ADD (hooks the finished chapter plants), REMOVE/COMPRESS (material now covered — recall, don't re-derive), and UPDATE (handoffs whose shape changed, framings that drifted, false recalls, verdict leaks). Claude then verifies Codex's quotes against the sources (grep — the Ch 5 test confirmed all Codex quotes but the check is mandatory) and MERGES both passes. **The deliverable is a clean updated outline** — `draft/chN_outline_updated_<date>.md`, the ACTIVE-v3 section as the snapshot with the merged deltas applied silently: no change-tracking, no commentary on what moved, just the outline as it should read given the finished predecessor chapters. New factual claims surfaced by the update (e.g., a number the old outline mis-attributed to a prior chapter) get `[needs source]`, never silent adoption. The author reviews the updated outline itself; drafting starts from it.
10. **(Periodically) Run the flow review** (see §4) after a chapter is added.

---

## 3b. Findings walkthrough — how review findings are presented (set 2026-08-08)

After any review-* pass, findings are saved to a `draft/chN_<pass>_findings_<date>.md` checklist, then walked through **one at a time**. The report dump is the archive, never the interface. **This rule OVERRIDES every individual review skill's own output format** — including review-line-edit's "numbered proposals list" and any other pass that describes a batch report. If a skill's format conflicts with this section, this section wins (violated once on 2026-08-09 when the line edit shipped as a 25-item list; do not repeat). Sentence-level passes use the pinker-style preview format (verbatim context, `>>` markers, fixed 1/2/3 options).

**Each finding = ONE AskUserQuestion whose `question` field CONTAINS the context paragraph (calibrated 2026-08-08, after three failure modes).** The question field itself carries 3-4 sentences: what the problem is, where it sits (quote a phrase if it helps), why it was flagged — ending in the actual question. Then the options, recommended first. The context must live INSIDE the dialog because the question UI takes over the screen and chat text written before a tool call can be silently dropped; a paragraph in chat followed by a bare one-line question shows the author only the one-liner. NOT a bare label (author can't tell what the problem is), NOT a five-part memo in chat (too much text, and it vanishes anyway). Author asks when more depth is wanted. One finding, one decision, then the next.

**Placeholder format (added 2026-08-09).** Plain `[TBD: what goes here]` — never `[TBD — author: ...]`. The TBDs are always the author's; the tag is noise.

**Plain language in walkthroughs (added 2026-08-09).** No editor/linguistics jargon in finding presentations: not "gloss" (say "a short explanation in parentheses"), not "apposition," "lede," "anaphora," "antecedent" (say "what the word points back to"), "metadiscourse," or similar. The author flagged this; describe problems the way you'd say them out loud to a colleague who doesn't edit for a living.

## 4. The flow-review subroutine (whole-book, cross-chapter)

Flow is *between* chapters (transitions, cross-refs, redundancy, gaps), so review the **whole document at once**, not chapter by chapter.

1. **Export** the ACTIVE docx to markdown with **pandoc** (NOT docling — docling silently drops content; see gotcha):
   `pandoc --track-changes=accept --wrap=none -t gfm-raw_html "<docx>" -o "<out.md>"`, then strip the stale auto-TOC at the top of the output.
2. **Trim the input to fit the model file cap (see gotcha below).** Drop the TOC, drop the long concept/overview prose (it's already in the prompt benchmark), and drop stub/unwritten chapters. Keep only the real chapter bodies. Confirm it is **under ~48,000 chars**.
3. **Run the reusable prompt** against external models:
   - ChatGPT + Gemini via `ask-other-ai`: `python3 ~/.claude/skills/ask-other-ai/scripts/ask_ai.py --model {chatgpt|gemini} [--search] --prompt "$(cat draft/flow_review_prompt_otherai.md)" --file <trimmed.md>`
   - and/or Codex via the `codex-split` skill with `draft/codex_flow_review_prompt.md`.
   - The prompt carries the benchmark (reader + core concept), the architecture as the yardstick, a 9-10 point rubric, the output format, and guardrails (diagnose only, don't invent, flag gaps).
4. **Synthesize:** agreements across models = highest signal, act on those first. **Discard artifacts** (truncation, conversion scrambles). Note which prior issues the latest fixes resolved.

---

## 5. RoughDraft mechanics (the collaborative edit surface)

- **One server per session** on its own port + state-dir. The **"I'm done" button needs a live watcher** (run the re-arming `while ! roughdraft watch ...; do sleep 1; done` loop in the background).
- **Stop the server before editing the file on disk**, or you get save-conflict races ("modified since read"). After edits, restart server + watcher + reload the pane.
- **CriticMarkup only:** insertions `{++ ++}`, substitutions `{~~old~>new~~}`, comments `{>> <<}`. **Do NOT append trailing `{by="AI" at=...}` metadata** — RoughDraft assigns its own ids, and your extra tag renders as raw curly text.
- **"Resolve a comment" = archive then clear.** There is no hide-but-keep in RoughDraft. Snapshot threads into a `*_comments_archive.md` before clearing.
- **Port drift:** the server can come back on the default **7373** even if you asked for another. If the pane won't load, check the live port and point the pane there.
- **Back up** the working `.md` (timestamped) before large edits.

---

## 6. Gotchas / hard-won lessons

- **`ask_ai.py` truncates `--file` at `MAX_FILE_CHARS = 50000`.** Large exports are silently cut, and the models then review a truncated file (this produced a false "Ch 6 is incomplete" verdict from both ChatGPT and Gemini). **Always check the export's char count and trim to fit**, or raise the cap.
- **Use pandoc, NOT docling, to export the docx.** Verified 2026-06-09: on the ACTIVE docx, docling **silently dropped 51 of 498 source paragraphs** (~1000 words, incl. Ch 1 intro bullets) because it mishandles heavy track changes (242 ins / 238 del) plus comments. `pandoc --track-changes=accept --wrap=none -t gfm-raw_html` reproduced 100% of source paragraphs in document order, comments dropped, changes accepted. Always confirm completeness by comparing paragraph presence / word count against the raw `document.xml` text (zip the docx, read `word/document.xml`). For line-level critique of a specific section, still prefer the **clean per-chapter `.md` in `draft/`** over any whole-doc export.
- **No em dashes** (author preference). Use colons, commas, or rewrite.
- **No academic jargon in the framing** for the CIO reader (say "bank run risk," not "Diamond-Dybvig"; "what the hard data shows," not "my research"). Industry terms (NAV, mark, fair value, DPI, secondary) are fine.
- **Terminology check that already paid off:** the constructed value is, in industry terms, a **valuation** (process) → **fair value** / **"the mark"** (asset-level number) → **NAV** (fund-level aggregate). "Appraisal" is real-estate-specific.
- **Don't set chapters up to fail.** Every problem chapter needs its escape hatch + conditions. A recurring honest move: institutions cope by *not trusting the interim mark* and weighting **realized cash (DPI) over unrealized NAV** — name the institutional coping mechanism, then show what retail lacks.

---

## 7. Canonical sources

- **Authoritative chapter outline:** `~/Dropbox/OpeningPrivateMarkets Coaching/Vision, Ideation, and Outlining/Michael Ewens_Outline_ACTIVE.docx` (supersedes Notion for structure; Notion reconciliation pending). **Ignore its table of contents** (Ch 3/4 labels are swapped vs. the body; the body order is correct).
- **Things We Have to Believe** + **References** + **Chapter idea queue** live in Notion (see `CLAUDE.md`).
- **Working files** live in `draft/`: per-chapter outlines `chN_outline_*.md`; comments archives `*_comments_archive.md`; the flow-review prompts `flow_review_prompt_otherai.md` and `codex_flow_review_prompt.md`; docx exports `ACTIVE_outline_export_*.md`; trimmed review input `flow_review_input_*.md`; AI results `you_are_doing_a_flow_*_{ChatGPT,Gemini}.md` and `codex_flow_review_result_*.md`.

---

## 8. Current state (as of 2026-08-09)

- **In the manuscript** (`~/Dropbox/OpeningPrivateMarkets Coaching/Handouts, Guides, and Templates/Opening Private Marketing_Michael Ewens_Draft 1.docx`): **Ch 1-4.** Ch 4 merged 2026-08-09 (all TBDs still open inside it; author fills them directly in the manuscript).
- **Ch 4 build artifacts:** working master `draft/ch4_working.md` (bench-complete, Pangram 100% human); docx handoff `draft/Chapter_4_2026-08-09.docx`; audit trails `draft/ch4_review_chapter_findings_2026-08-08.md`, `ch4_skeptic_findings_2026-08-09.md`, `ch4_reader_findings_2026-08-09.md`, `ch4_craft_findings_2026-08-09.md`, `ch4_outline_coverage_2026-08-09.md`, comments archive `draft/ch4_comments_archive.md`.
- **Ch 4 passes run:** developmental, skeptic, reader, craft, line-edit (25), Pinker (8), Pangram (clean), outline coverage (G1/G2/G4 fixed). **Deferred by author:** source-audit, quant-figures. **Never run:** product-mechanics + fiduciary-counsel (fold into the source pass), guardrails (run as pre-publication gate), decision-tool (skipped for Ch 4).
- **Ch 4 open items:** in-text TBDs (chapter promise is DONE; still open: Columbia + Bessemer callouts, dispersion callout, Exhibits 4.1/4.2, incentive-comp stats at analysis/ch4_incentive_comp/, all [footnote]/[cite]/[needs source] markers); coverage gaps G3 (typical-portfolio picture) and G5-G8 (blockholder analogy, mirror-image sorting line, IAC Sept-2025 resource, pass-and-still-fail sentence); the orphaned Lerner-Schoar (2004) cite (recommended anchor: the two-sides-of-one-contract paragraph); staffing 1.28 decimal consistency (quant pass); two believe-table beliefs possibly missing from the Things We Have to Believe register (pooled-liquidity-without-forcing-assets-liquid; marks-don't-distort).
- **⚠️ Ch 5 outline VERSION GAP (2026-08-10):** the authoritative Ch 5 outline is now the author-edited Word file `~/Dropbox/OpeningPrivateMarkets Coaching/Vision, Ideation, and Outlining/Chapter_5_Outline_2026-08-10.docx` (Part 2 preamble + updated Ch 5 outline, moved there for Stacy). The markdown `draft/ch5_outline_export_2026-08-10.md` and `draft/ch5_outline_updated_2026-08-09.md` are ONE ROUND BEHIND (they lack the author's 23:18 Word edits). Before ANY Ch 5 drafting or outline work: pandoc-export that docx fresh and work from it — do not trust the markdown copies. The ACTIVE_v3 docx's own Ch 5 section is also superseded by this standalone file.
- **Ch 5-7 outlines:** template-complete and validated (2026-06-09); Ch 5 is the next chapter to draft. **Ch 5 opening-case decisions still open** (posed 2026-08-08): composite vs real product designer, which vehicle (interval / tender / evergreen), which anchor episode (BREIT is spoken for by Ch 8), cast continuity. Sourcing needs: redemption mechanics for the chosen vehicle, IF/TO cash-sleeve data from the Retail PE project, one verified stress episode.
- **Ch 8:** research assembled, outline scaffold built — start at `draft/ch8_INDEX.md`; all research figures UNVERIFIED pending primary-source checks. Author decisions logged there (DOL rule excluded from Ch 8; Intel brief mention only).
- **Process rules now in force:** §3b walkthroughs override every skill's own output format (one AskUserQuestion per finding, context inside the dialog, compact NOW/PROPOSED previews, fixed 1/2/3 options); plain `[TBD: ...]` placeholders; no editor jargon; md→docx as the closing step; outline-coverage check to be added to review-chapter (pending author OK).
- **Not yet done:** finalized Ch 7 and the Ch 8 outline have NOT been merged into the master ACTIVE outline docx; that reconciliation is still pending. Whole-book flow review (§4) not yet run with Ch 4 in the manuscript.

<!-- superseded state below (2026-06-09): -->

### Prior state (2026-06-09, superseded)

- **Done / validated:** Ch 5 (liquidity), Ch 6 (valuation), and Ch 7 (incentives / lemons) are template-complete; external models confirm Ch 5-7 integrate. Ch 7 finalized in `draft/ch7_outline_incentives_2026-06-07.md`.
- **In progress — Chapter 8 ("We've Been Here Before," the evidence chapter).** Research assembled and reconciled; outline scaffold built. **Start at `draft/ch8_INDEX.md`** (index of every Ch 8 file + the author decisions). Key files: `draft/ch8_outline_clean_2026-06-09.md` (current working outline — six anchors, the REBUILT NAV-REIT worked example, opener that names the Entry/Exit/Preservation spine, transition to Ch 9); three research pulls (`ch8_perplexity_research_results_2026-06-09.md`, `ch8_gemini_research_results_2026-06-09.md`, `ch8_perplexity_dc_tdf_results_2026-06-09.md`); the merged shortlist (`ch8_research_merged_shortlist_2026-06-09.md`); two Codex critiques (`ch8_codex_critique_and_review_2026-06-09.md`, `ch8_codex_critique2_2026-06-09.md`). **All research figures are UNVERIFIED leads** pending primary-source checks. Author decisions: the DOL PE-in-401(k) rule debate is EXCLUDED from Ch 8 (book backdrop, handled elsewhere); Intel = brief mention only; market-completion pitch still needs a home among the anchors; verification triage and Market Events DB load are pending.
- **Next target — Chapter 9** ("Where I Land" / gatekeepers): the verdict plus the unifying decision framework that Ch 8's transition hands to.
- **Process rules added 2026-06-09:** (1) project `CLAUDE.md` "RoughDraft iterations — suggestions only" (after a doc's first version, all AI changes are CriticMarkup suggestions; comments anchor on a word). (2) RoughDraft skill hard rule (`~/.claude/skills/roughdraft/SKILL.md`): comments/replies use the INLINE full-attribute form — `{==anchor==}{>>text<<}{id="c1" by="user" at="..."}{>>reply<<}{id="c2" by="AI" at="..." re="c1"}` — NEVER the compact `{#c1}` + YAML-endmatter form (documented as "preferred" but does not render replies in shipped 0.1.x).
- **Not yet done:** finalized Ch 7 and the Ch 8 outline have NOT been merged into the master ACTIVE docx (`~/Dropbox/OpeningPrivateMarkets Coaching/Vision, Ideation, and Outlining/Michael Ewens_Outline_ACTIVE.docx`); that reconciliation is still pending.
- **Older secondary cleanups (still open):** Ch 4 reads as a household-behavior survey rather than a fiduciary lens; Ch 3 over-previews Preservation; scrub academic drift; the Ch 1 opener re-anchor (John → CIO reader).
