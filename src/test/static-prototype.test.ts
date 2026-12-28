import { readFileSync, readdirSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { describe, expect, it } from "vitest";

const site = resolve("public/site");
const screens = ["index.html", "check.html", "check-report.html", "journey.html"];

describe("Static prototype delivery rules", () => {
  it("ships Step 1 only, without executable scripts or form submissions", () => {
    expect(readdirSync(site).filter((name) => name.endsWith(".html")).sort()).toEqual([...screens].sort());
    for (const screen of screens) {
      const html = readFileSync(resolve(site, screen), "utf8");
      expect(html).not.toMatch(/<script\b|<form\b|\son\w+\s*=|javascript:/i);
    }
  });

  it("keeps navigation relative and points every unfinished destination to an existing screen", () => {
    for (const screen of screens) {
      const document = new DOMParser().parseFromString(readFileSync(resolve(site, screen), "utf8"), "text/html");
      for (const link of document.querySelectorAll("a[href]")) {
        const href = link.getAttribute("href") ?? "";
        if (href.startsWith("#") || href.startsWith("mailto:")) continue;
        expect(href).toMatch(/^[^/:]+\.html$/);
        expect(existsSync(resolve(site, href))).toBe(true);
      }
    }
  });

  it("ships the actual local font files required by the standalone stylesheet", () => {
    const cssPath = resolve(site, "assets/site.css");
    const css = readFileSync(cssPath, "utf8");
    for (const [, file] of css.matchAll(/url\('([^']+)'\)/g)) {
      expect(file).toBeTruthy();
      expect(existsSync(resolve(dirname(cssPath), file ?? ""))).toBe(true);
    }
    expect(css).not.toMatch(/__l5e|https?:|@import/);
    expect(existsSync(resolve(site, ".nojekyll"))).toBe(true);
  });

  it("deploys only the standalone folder, on main pushes or manual main runs, without building", () => {
    const workflow = readFileSync(resolve(".github/workflows/deploy-pages.yml"), "utf8");
    expect(workflow).toMatch(/push:\s+branches: \[main\]/);
    expect(workflow).toContain("workflow_dispatch:");
    expect(workflow).toContain("if: github.ref == 'refs/heads/main'");
    expect(workflow).toContain("run: test -s public/site/index.html");
    expect(workflow).toContain("path: public/site");
    expect(workflow).not.toMatch(/npm|bun |pnpm|yarn|run:.*build/);
  });
});