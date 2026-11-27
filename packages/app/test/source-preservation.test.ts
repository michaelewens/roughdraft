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
      "Text with a [link][ref].",
      "",
      "[ref]: https://example.com",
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

  it("edits the right block when a setext heading and a link definition shift block counts", () => {
    const source = [
      "Title",
      "=====",
      "Intro.",
      "",
      "[ref]: /target",
      "",
      "Tail.",
      "",
    ].join("\n");
    const state = load(source);
    const nodes = structuredClone(state.doc.content ?? []);
    const intro = nodes.findIndex(
      (node) =>
        node.type === "paragraph" && JSON.stringify(node).includes("Intro."),
    );
    expect(intro).toBeGreaterThan(-1);
    nodes[intro] = withText(nodes[intro] as JSONContent, "Edited intro.");

    expect(save(state, nodes)).toBe(source.replace("Intro.", "Edited intro."));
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
});
