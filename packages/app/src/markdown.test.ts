import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  normalizeBlockSpacing,
  rawMarkdownBlockAttribute,
  splitYamlFrontmatter,
  toHtml,
  toMarkdown,
} from "./markdown";

function readMarkdownFixture(name: string): string {
  return fs.readFileSync(
    path.join(process.cwd(), "test", "fixtures", "markdown", name),
    "utf8",
  );
}

describe("splitYamlFrontmatter", () => {
  it("preserves CRLF frontmatter byte-for-byte while splitting the body", () => {
    const input = "---\r\ntitle: CRLF\r\n---\r\n\r\n# Body\r\n";

    expect(splitYamlFrontmatter(input)).toEqual({
      frontmatter: "---\r\ntitle: CRLF\r\n---\r\n\r\n",
      body: "# Body\r\n",
    });
  });

  it("preserves empty frontmatter and table-like YAML text", () => {
    const empty = "---\n---\n\n# Body\n";
    const tableLike = readMarkdownFixture("frontmatter-table-yaml.md");

    expect(splitYamlFrontmatter(empty)).toEqual({
      frontmatter: "---\n---\n\n",
      body: "# Body\n",
    });
    expect(splitYamlFrontmatter(tableLike).frontmatter).toContain(
      "  | column | value |",
    );
  });
});

describe("toHtml", () => {
  it("preserves original markdown paths while resolving rendered URLs", () => {
    const html = toHtml(
      "[Draft](notes/draft.md)\n\n![Sketch](images/sketch.png)\n\n[Docs](https://example.com)",
      {
        resolveFileUrl: (path) => `/api/files?path=${encodeURIComponent(path)}`,
      },
    );

    expect(html).toContain(
      '<a href="/api/files?path=notes%2Fdraft.md" data-markdown-src="notes/draft.md">Draft</a>',
    );
    expect(html).toContain(
      '<img src="/api/files?path=images%2Fsketch.png" alt="Sketch" data-markdown-src="images/sketch.png">',
    );
    expect(html).toContain(
      '<a href="https://example.com" data-markdown-src="https://example.com" target="_blank" rel="noreferrer noopener">Docs</a>',
    );
  });

  it("can resolve markdown document links separately from file assets", () => {
    const html = toHtml(
      "[Target](local-link-target.md)\n\n![Diagram](local-link-target.md)",
      {
        resolveFileUrl: (path) => `/api/files?path=${encodeURIComponent(path)}`,
        resolveLinkUrl: (path) =>
          path.endsWith(".md")
            ? `/?path=${encodeURIComponent(`/project/${path}`)}`
            : null,
      },
    );

    expect(html).toContain(
      '<a href="/?path=%2Fproject%2Flocal-link-target.md" data-markdown-src="local-link-target.md">Target</a>',
    );
    expect(html).toContain(
      '<img src="/api/files?path=local-link-target.md" alt="Diagram" data-markdown-src="local-link-target.md">',
    );
  });

  it("renders in-page anchors, mailto links, task lists, and table fixtures", () => {
    const html = toHtml(
      `${readMarkdownFixture("links-and-images.md")}\n${readMarkdownFixture("tables-and-task-lists.md")}`,
    );

    expect(html).toContain(
      '<a href="#links-and-images" data-markdown-src="#links-and-images">In-page anchor</a>',
    );
    expect(html).toContain(
      '<a href="mailto:review@example.com" data-markdown-src="mailto:review@example.com">Mail</a>',
    );
    expect(html).toContain('<ul data-type="taskList">');
    expect(html).toContain("<table>");
    expect(html).toContain(
      '<img src="./images/sketch.png" alt="Sketch" title="Sketch title" data-markdown-src="./images/sketch.png">',
    );
  });

  it("round-trips headerless HTML tables to valid GFM table markdown", () => {
    expect(toMarkdown(toHtml(readMarkdownFixture("headerless-table.md")))).toBe(
      [
        "# Headerless Table",
        "",
        "|     |     |",
        "| --- | --- |",
        "| First | Ready |",
        "| Second | Open |",
        "",
      ].join("\n"),
    );
  });
});

describe("normalizeBlockSpacing", () => {
  it("keeps a blank line around headings instead of deleting it", () => {
    const spaced = [
      "# Plan",
      "",
      "## Goal",
      "",
      "Build a service.",
      "",
      "## Source References",
      "",
      "- First reference",
      "- Second reference",
      "",
    ].join("\n");

    expect(toMarkdown(toHtml(spaced))).toBe(spaced);
  });

  it("leaves blank lines and # comments inside fenced code alone", () => {
    const fenced = [
      "Intro.",
      "",
      "```bash",
      "# install",
      "",
      "",
      "npm install",
      "```",
      "",
    ].join("\n");

    expect(toMarkdown(toHtml(fenced))).toBe(fenced);
  });

  it("treats a line of inline code with backticks as text, not a fence", () => {
    const markdown = "```a``b``` is inline code.\n\n\n\nNext.\n";

    expect(normalizeBlockSpacing(markdown)).toBe(
      "```a``b``` is inline code.\n\nNext.\n",
    );
  });

  it("leaves blank lines inside a fence nested four spaces deep", () => {
    const markdown = "- outer\n\n    ```bash\n    one\n\n\n    two\n    ```\n";

    expect(normalizeBlockSpacing(markdown)).toBe(markdown);
  });

  it("keeps a multi-paragraph list item as two paragraphs", () => {
    const html =
      "<ol><li><p>First paragraph.</p><p>Second paragraph.</p></li><li><p>Next.</p></li></ol>";
    const markdown = toMarkdown(html);

    expect(markdown).toMatch(/First paragraph\.\n\n {2,3}Second paragraph\./);
    expect(markdown).not.toMatch(/^[ \t]+$/m);
  });

  it("keeps a nested list tight and nested under bullets and numbers", () => {
    const bullets = "- a\n- b\n  - c\n- d\n";
    const numbers = "1. one\n2. two\n   - sub\n3. three\n";

    expect(toMarkdown(toHtml(bullets))).toBe(bullets);
    // Under "2. " the content column is 3: two spaces would un-nest "sub".
    expect(toMarkdown(toHtml(numbers))).toBe(numbers);
  });

  it("keeps a blank line inside fenced code in a list item", () => {
    const markdown = "- a\n\n  ```\n  x\n\n  - y\n  ```\n";

    expect(toMarkdown(toHtml(markdown))).toContain("  x\n\n  - y\n");
  });

  it("preserves paragraph separation", () => {
    const spaced = "First paragraph.\n\nSecond paragraph.\n";

    expect(toMarkdown(toHtml(spaced))).toBe(spaced);
  });

  it("uses dash bullet markers and compact list indentation", () => {
    const html = "<ul><li>Alpha</li><li>Beta</li></ul>";

    expect(toMarkdown(html)).toBe("- Alpha\n- Beta\n");
  });

  it("serializes thematic breaks as --- so they round-trip without churn", () => {
    const withRule = "Before.\n\n---\n\nAfter.\n";

    const serialized = toMarkdown(toHtml(withRule));
    expect(serialized).toContain("\n---\n");
    expect(serialized).not.toContain("* * *");
    expect(serialized).toBe(withRule);
  });
});

describe("toMarkdown", () => {
  it("round-trips local links and images to normalized markdown paths", () => {
    const markdown = toMarkdown(
      '<p><a href="/api/files?path=notes%2Fdraft.md" data-markdown-src="../notes/draft.md">Draft</a></p><p><img src="/api/files?path=images%2Fsketch.png" alt="Sketch" data-markdown-src="images/sketch.png"></p>',
    );

    expect(markdown).toContain("[Draft](../notes/draft.md)");
    expect(markdown).toContain("![Sketch](./images/sketch.png)");
  });

  it("keeps in-page anchors untouched", () => {
    const markdown = toMarkdown(
      '<p><a href="#comments">Jump to comments</a></p>',
    );

    expect(markdown).toBe("[Jump to comments](#comments)\n");
  });

  it("ends output with exactly one newline", () => {
    expect(toMarkdown("<p>Done</p>\n\n")).toBe("Done\n");
  });

  it("documents the raw HTML policy for generic inline HTML and protected blocks", () => {
    expect(toMarkdown('<p><span data-x="1">raw</span></p>')).toBe("raw\n");

    const protectedMarkdown = "<!-- keep this source note -->\n";
    const encoded = encodeURIComponent(protectedMarkdown);

    expect(
      toMarkdown(`<div ${rawMarkdownBlockAttribute}="${encoded}"></div>`),
    ).toBe(protectedMarkdown);
  });
});
