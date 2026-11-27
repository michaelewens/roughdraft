import type { JSONContent } from "@tiptap/core";
import { describe, expect, it } from "vitest";
import {
  criticMarkdownToEditorState,
  editorStateToCriticMarkdown,
} from "../src/critic-markup";

function load(markdown: string) {
  const state = criticMarkdownToEditorState(markdown);
  expect(state.source).not.toBeNull();
  return state;
}

function save(
  state: ReturnType<typeof criticMarkdownToEditorState>,
  content: JSONContent[],
  comments = state.comments,
) {
  return editorStateToCriticMarkdown({ ...state.doc, content }, comments, {
    frontmatter: state.frontmatter,
    endmatter: state.endmatter,
    source: state.source,
  });
}

function withText(node: JSONContent, text: string): JSONContent {
  return { ...node, content: [{ type: "text", text }] };
}

describe("saving with the source snapshot", () => {
  it("returns the source unchanged when nothing was edited", () => {
    const source = [
      "Title",
      "=====",
      "",
      "* star bullet",
      "",
      "| a | b |",
      "|:--|--:|",
      "| 1 | 2 |",
      "",
      "***",
      "",
      "Text with a [link](https://example.com).",
      "",
    ].join("\n");
    const state = load(source);

    expect(save(state, state.doc.content ?? [])).toBe(source);
  });

  it("keeps a list that directly follows a paragraph attached when another block is edited", () => {
    const source = "Setup:\n1. one\n2. two\n\nTail.\n";
    const state = load(source);
    const nodes = structuredClone(state.doc.content ?? []);
    const last = nodes.length - 1;
    nodes[last] = withText(nodes[last] as JSONContent, "Tail edited.");

    expect(save(state, nodes)).toBe("Setup:\n1. one\n2. two\n\nTail edited.\n");
  });

  it("edits the right block after a setext heading and keeps the heading", () => {
    const source = "Title\n=====\nIntro.\n\nTail.\n";
    const state = load(source);
    const nodes = structuredClone(state.doc.content ?? []);
    nodes[1] = withText(nodes[1] as JSONContent, "Edited intro.");

    // The edited paragraph gets a blank line after the setext underline;
    // nothing else changes.
    expect(save(state, nodes)).toBe("Title\n=====\n\nEdited intro.\n\nTail.\n");
  });

  it("does not use a snapshot for a document with link reference definitions", () => {
    const state = criticMarkdownToEditorState(
      "See [link][ref].\n\nEdit one.\n\n[ref]: /target\n\nEdit two.\n",
    );
    expect(state.source).toBeNull();
  });

  it("does not use a snapshot for an unclosed fence or CRLF line endings", () => {
    expect(
      criticMarkdownToEditorState("Intro.\n\n```js\ncode\n").source,
    ).toBeNull();
    expect(
      criticMarkdownToEditorState("# Title\r\n\r\nPara.\r\n").source,
    ).toBeNull();
  });

  it("keeps two id-less comments distinct after their blocks swap places", () => {
    const source = "A {==a==}{>>note A<<}.\n\nB {==b==}{>>note B<<}.\n";
    const state = load(source);
    const nodes = structuredClone(state.doc.content ?? []);
    nodes.reverse();

    const reloaded = criticMarkdownToEditorState(save(state, nodes));
    const bodies = [...reloaded.comments.values()].map((c) => c.content).sort();
    expect(bodies).toEqual(["note A", "note B"]);
  });

  it("keeps a paragraph separate from a following setext heading", () => {
    const state = load("# Old\nTitle\n=====\n");
    const nodes = structuredClone(state.doc.content ?? []);
    nodes[0] = {
      type: "paragraph",
      content: [{ type: "text", text: "Intro" }],
    };

    const reloaded = criticMarkdownToEditorState(save(state, nodes));
    expect(reloaded.doc.content?.map((node) => node.type)).toEqual([
      "paragraph",
      "heading",
    ]);
  });

  it("keeps an indented code block separate from a paragraph before it", () => {
    const state = load("# Heading\n    indented code\n");
    const nodes = structuredClone(state.doc.content ?? []);
    nodes[0] = {
      type: "paragraph",
      content: [{ type: "text", text: "Intro" }],
    };

    const reloaded = criticMarkdownToEditorState(save(state, nodes));
    expect(reloaded.doc.content?.map((node) => node.type)).toEqual([
      "paragraph",
      "codeBlock",
    ]);
  });

  it("does not undo an edit that serializes the same as the source", () => {
    const state = load("\\*\\*word\\*\\*\n\nTail.\n");
    const nodes = structuredClone(state.doc.content ?? []);
    nodes[0] = {
      type: "paragraph",
      content: [{ type: "text", text: "word", marks: [{ type: "bold" }] }],
    };

    const reloaded = criticMarkdownToEditorState(save(state, nodes));
    expect(JSON.stringify(reloaded.doc.content?.[0])).toContain('"bold"');
  });

  it("copies a block verbatim when only an endmatter reply was added", () => {
    const source = [
      "Para {==one==}{>>Root<<}{#c1}  with  spacing.",
      "",
      "| a |  b |",
      "|---|---|",
      "",
      "---",
      "comments:",
      "  c1:",
      "    by: user",
      '    at: "2026-01-01T00:00:00.000Z"',
      "",
    ].join("\n");
    const state = load(source);
    const comments = new Map(state.comments);
    comments.set("c2", {
      id: "c2",
      content: "A reply",
      createdAt: "2026-01-02T00:00:00.000Z",
      authorType: "ai",
      authorId: null,
      parentCommentId: "c1",
    });

    const saved = save(state, state.doc.content ?? [], comments);
    expect(saved.startsWith(source.split("\n---\n")[0] ?? "")).toBe(true);
    expect(saved).toContain("A reply");
  });

  it("puts a blank line before a thematic break that replaces a heading under a paragraph", () => {
    const source = "Paragraph\n# Heading\n";
    const state = load(source);
    const nodes = structuredClone(state.doc.content ?? []);
    nodes[1] = { type: "horizontalRule" };

    const saved = save(state, nodes);
    expect(saved).toBe("Paragraph\n\n---\n");
    // Reloading must still show a paragraph, not a setext heading.
    expect(
      criticMarkdownToEditorState(saved).doc.content?.map((node) => node.type),
    ).toEqual(["paragraph", "horizontalRule"]);
  });

  it("writes a suggestion inside code without Markdown escaping", () => {
    const state = load("```js\nlet {~~foo_bar~>baz_qux~~} = 1;\n```\n");

    expect(save(state, state.doc.content ?? [])).toContain(
      "{~~foo_bar~>baz_qux~~}",
    );
  });

  it("keeps code text around a suggestion that shares a comment", () => {
    const comment = {
      id: "c1",
      content: "check",
      createdAt: "2026-01-01T00:00:00.000Z",
      authorType: "user" as const,
      authorId: null,
    };
    const ref = { type: "commentRef", attrs: { commentIds: ["c1"] } };
    const doc: JSONContent = {
      type: "doc",
      content: [
        {
          type: "codeBlock",
          attrs: { language: "js" },
          content: [
            { type: "text", text: "const x = 1", marks: [ref] },
            {
              type: "text",
              text: " + 2",
              marks: [
                ref,
                {
                  type: "criticChange",
                  attrs: {
                    kind: "addition",
                    changeId: "s1",
                    createdAt: "2026-01-01T00:00:00.000Z",
                    authorType: "user",
                    authorId: null,
                  },
                },
              ],
            },
            { type: "text", text: ";", marks: [ref] },
          ],
        },
      ],
    };

    const saved = editorStateToCriticMarkdown(doc, new Map([["c1", comment]]));
    expect(saved).toContain("const x = 1");
    expect(saved).toContain("+ 2");
    expect(saved).toMatch(/;==\}\{>>check<<\}/);
  });

  it("keeps blank lines inside a commented code block when the comment changes (#125)", () => {
    const source = [
      "```bash",
      "# install",
      "",
      "",
      "{==npm install==}{>>pin the version<<}",
      "```",
      "",
    ].join("\n");
    const state = load(source);
    const [comment] = [...state.comments.values()];
    expect(comment).toBeDefined();
    const comments = new Map(state.comments);
    comments.set(comment?.id ?? "", {
      ...(comment as NonNullable<typeof comment>),
      content: "pin to 10.x",
    });

    const saved = save(state, state.doc.content ?? [], comments);
    expect(saved).toContain(
      "```bash\n# install\n\n\n{==npm install==}{>>pin to 10.x<<}",
    );
  });

  it("writes an edited comment body instead of the stale source text", () => {
    const source = "Para one {==here==}{>>old note<<}.\n\nPara two.\n";
    const state = load(source);
    const [comment] = [...state.comments.values()];
    const comments = new Map(state.comments);
    comments.set(comment?.id ?? "", {
      ...(comment as NonNullable<typeof comment>),
      content: "new note",
    });

    const saved = save(state, state.doc.content ?? [], comments);
    expect(saved).toContain("{>>new note<<}");
    expect(saved).not.toContain("old note");
    expect(saved.endsWith("\n\nPara two.\n")).toBe(true);
  });

  it("keeps untouched neighbours byte-identical when a block is inserted", () => {
    const source = "# A\n\n| x |  y |\n|---|---|\n| 1 |  2 |\n\n* item\n";
    const state = load(source);
    const nodes = structuredClone(state.doc.content ?? []);
    nodes.splice(1, 0, {
      type: "paragraph",
      content: [{ type: "text", text: "New paragraph." }],
    });

    expect(save(state, nodes)).toBe(
      "# A\n\nNew paragraph.\n\n| x |  y |\n|---|---|\n| 1 |  2 |\n\n* item\n",
    );
  });

  describe("lists", () => {
    const editFirstText = (node: JSONContent, from: string, to: string) =>
      JSON.parse(JSON.stringify(node).replace(from, to)) as JSONContent;

    it("rewrites only the edited item and keeps its neighbours byte-for-byte", () => {
      const source =
        "Intro.\n\n- one *x*\n- two __y__\n  - nested *z*\n- three\n\nTail.\n";
      const state = load(source);
      const nodes = structuredClone(state.doc.content ?? []);
      nodes[1] = editFirstText(nodes[1] as JSONContent, '"three"', '"three!"');

      expect(save(state, nodes)).toBe(
        "Intro.\n\n- one *x*\n- two __y__\n  - nested *z*\n- three!\n\nTail.\n",
      );
    });

    it("writes an added item with the list's own bullet character", () => {
      const source = "* one\n* two\n";
      const state = load(source);
      const nodes = structuredClone(state.doc.content ?? []);
      const list = nodes[0] as JSONContent;
      const items = list.content ?? [];
      list.content = [
        ...items,
        editFirstText(items[1] as JSONContent, '"two"', '"three"'),
      ];

      expect(save(state, nodes)).toBe("* one\n* two\n* three\n");
    });

    it("keeps a numbered list's ) delimiter on an edited item", () => {
      const state = load("1) one\n2) two\n");
      const nodes = structuredClone(state.doc.content ?? []);
      nodes[0] = editFirstText(nodes[0] as JSONContent, '"two"', '"deux"');

      expect(save(state, nodes)).toBe("1) one\n2) deux\n");
    });

    const reloadTypes = (markdown: string) =>
      (criticMarkdownToEditorState(markdown).doc.content ?? []).map((node) =>
        node.type === "bulletList" || node.type === "orderedList"
          ? `${node.type}:${node.content?.length}`
          : node.type,
      );

    it("keeps the items of an indented list as siblings when one is edited", () => {
      const state = load("  - a\n  - b\n  - c\n");
      const nodes = structuredClone(state.doc.content ?? []);
      nodes[0] = editFirstText(nodes[0] as JSONContent, '"c"', '"C"');

      expect(reloadTypes(save(state, nodes))).toEqual(["bulletList:3"]);
    });

    it("writes a changed start number and keeps a start of zero", () => {
      const restart = load("3. a\n4. b\n");
      const restartNodes = structuredClone(restart.doc.content ?? []);
      (restartNodes[0] as JSONContent).attrs = {
        ...(restartNodes[0] as JSONContent).attrs,
        start: 8,
      };
      expect(save(restart, restartNodes)).toMatch(/^8\. a\n9\. b\n$/);

      const zero = load("0. a\n1. b\n");
      const zeroNodes = structuredClone(zero.doc.content ?? []);
      zeroNodes[0] = editFirstText(zeroNodes[0] as JSONContent, '"a"', '"A"');
      expect(save(zero, zeroNodes)).toBe("0. A\n1. b\n");
    });

    it("keeps one list when an item is emptied or added to a one-item list", () => {
      const stars = load("* a\n* b\n* c\n");
      const starNodes = structuredClone(stars.doc.content ?? []);
      const middle = (starNodes[0] as JSONContent).content?.[1];
      if (middle) middle.content = [{ type: "paragraph" }];
      expect(reloadTypes(save(stars, starNodes))).toEqual(["bulletList:3"]);

      const single = load("- only\n\nNext.\n");
      const singleNodes = structuredClone(single.doc.content ?? []);
      const list = singleNodes[0] as JSONContent;
      list.content = [
        ...(list.content ?? []),
        editFirstText(list.content?.[0] as JSONContent, '"only"', '"second"'),
      ];
      expect(save(single, singleNodes)).toBe("- only\n- second\n\nNext.\n");
    });

    it("keeps the blank lines of a loose list around an edited item", () => {
      const state = load("- one\n\n- two\n\n- three\n");
      const nodes = structuredClone(state.doc.content ?? []);
      nodes[0] = editFirstText(nodes[0] as JSONContent, '"two"', '"2"');

      expect(save(state, nodes)).toBe("- one\n\n- 2\n\n- three\n");
    });
  });

  it("writes emphasis in an edited block with the marker the document uses", () => {
    const stars = load("A *b* c.\n\nTail *t*.\n");
    const starNodes = structuredClone(stars.doc.content ?? []);
    starNodes[0] = JSON.parse(
      JSON.stringify(starNodes[0]).replace('" c."', '" c!"'),
    ) as JSONContent;
    expect(save(stars, starNodes)).toBe("A *b* c!\n\nTail *t*.\n");

    const underscores = load("A _b_ c.\n\nTail _t_.\n");
    const underscoreNodes = structuredClone(underscores.doc.content ?? []);
    underscoreNodes[0] = JSON.parse(
      JSON.stringify(underscoreNodes[0]).replace('" c."', '" c!"'),
    ) as JSONContent;
    expect(save(underscores, underscoreNodes)).toBe("A _b_ c!\n\nTail _t_.\n");
  });

  it("keeps emphasis valid when its text holds the document's marker", () => {
    const state = load("*one* *two*\n\n_a*b_\n");
    const nodes = structuredClone(state.doc.content ?? []);
    nodes[1] = JSON.parse(
      JSON.stringify(nodes[1]).replace('"a*b"', '"a*bc"'),
    ) as JSONContent;

    const reloaded = criticMarkdownToEditorState(save(state, nodes));
    expect(reloaded.doc.content?.[1]?.content).toEqual([
      { type: "text", marks: [{ type: "italic" }], text: "a*bc" },
    ]);
  });

  it("ignores code and link targets when choosing the emphasis marker", () => {
    const source = [
      "Some *italic* text and [docs](https://x.test/_a_/_b_).",
      "",
      "```js",
      "_c_ _d_ _e_",
      "````",
      "",
      "Code `` ` `` and `_f_`.",
      "",
    ].join("\n");
    const state = load(source);
    const nodes = structuredClone(state.doc.content ?? []);
    nodes[0] = JSON.parse(
      JSON.stringify(nodes[0]).replace('" text and "', '" words and "'),
    ) as JSONContent;

    expect(save(state, nodes).split("\n")[0]).toBe(
      "Some *italic* words and [docs](https://x.test/_a_/_b_).",
    );
  });
});
