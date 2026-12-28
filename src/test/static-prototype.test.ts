import { readFileSync, readdirSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { describe, expect, it } from "vitest";

const site = resolve("public/site");
const screens = ["index.html", "check.html", "check-report.html", "journey.html", "signup.html", "setup-banner.html", "setup-install.html", "setup-done.html", "day-30.html", "move.html", "pricing.html", "tested.html", "support.html", "support-reply.html", "leave.html"];

describe("Static prototype delivery rules", () => {
  it("keeps the followed example record identical from home to the file the customer takes away", () => {
    const records = ["index.html", "setup-done.html", "day-30.html", "leave.html"].map((screen) => {
      const document = new DOMParser().parseFromString(readFileSync(resolve(site, screen), "utf8"), "text/html");
      const record = document.querySelector('[aria-label="Example consent record"]');
      expect(record).not.toBeNull();
      expect(record?.textContent).toContain("1 December 2026");
      expect(record?.textContent).toContain("14:07 · shop.example");
      expect(record?.querySelector(".example")?.textContent).toBe("Example");
      expect(Array.from(record?.querySelectorAll("dd") ?? []).map((item) => item.textContent)).toEqual(["allowed", "not allowed", "1", "/cart"]);
      return record?.innerHTML;
    });
    expect(records[1]).toBe(records[0]);
    expect(records[2]).toBe(records[0]);
    expect(records[3]).toBe(records[0]);
  });

  it("keeps the supplied first-month figures without new calculations", () => {
    const document = new DOMParser().parseFromString(readFileSync(resolve(site, "day-30.html"), "utf8"), "text/html");
    expect(document.querySelector(".account-meta")?.textContent).toContain("shop.example · Free");
    expect(document.querySelector(".account-meta time")?.textContent).toBe("31 December 2026");
    expect(document.querySelector(".status-card > .label")?.textContent).toBe("Last seen on your site: today, 09:12.");
    expect(document.querySelector(".visitor-total")?.textContent).toBe("8,200 of 10,000");
    expect(document.querySelector(".next-price strong")?.textContent).toBe("€0");
    expect(Array.from(document.querySelectorAll(".choice-totals dd")).map((item) => item.textContent)).toEqual(["61%", "27%", "12%"]);
  });

  it("ships the fifteen screens without executable scripts or form submissions", () => {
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

  it("sends only the footer's Prototype map link to the map, last in the list", () => {
    for (const screen of screens) {
      const document = new DOMParser().parseFromString(readFileSync(resolve(site, screen), "utf8"), "text/html");
      const mapLinks = Array.from(document.querySelectorAll('a[href="journey.html"]'));
      expect(mapLinks).toHaveLength(1);
      expect(mapLinks[0]?.textContent).toBe("Prototype map");
      expect(document.querySelector(".footer-nav a:last-child")).toBe(mapLinks[0]);
      expect(document.body.textContent).not.toMatch(/Journey map|What we check(?! before)/);
    }
  });

  it("uses the supplied phone menu on public screens and a logo-only header on account screens", () => {
    const publicScreens = ["index.html", "check.html", "check-report.html", "journey.html", "move.html", "pricing.html", "tested.html", "support.html"];
    for (const screen of screens) {
      const document = new DOMParser().parseFromString(readFileSync(resolve(site, screen), "utf8"), "text/html");
      const menu = Array.from(document.querySelectorAll('nav[aria-label="Mobile navigation"] a')).map((link) => `${link.textContent?.replace(/\s+/g, " ").trim()}>${link.getAttribute("href")}`);
      if (publicScreens.includes(screen)) {
        expect(menu).toEqual(["Pricing>pricing.html", "Move from another tool>move.html", "How we test it>tested.html", "Start free>signup.html", "Log in>day-30.html", "Write to us →>support.html", "hello@optcount.com>mailto:hello@optcount.com"]);
      } else {
        expect(menu).toEqual([]);
        expect(document.querySelectorAll("header a")).toHaveLength(1);
      }
    }
  });

  it("shows the supplied prices on the pricing screen and nowhere a different one", () => {
    const document = new DOMParser().parseFromString(readFileSync(resolve(site, "pricing.html"), "utf8"), "text/html");
    const rows = Array.from(document.querySelectorAll(".price-table tbody tr")).map((row) => Array.from(row.children).map((cell) => cell.textContent));
    expect(rows).toEqual([["5,000", "€0", "€0"], ["60,000", "€9", "€13"], ["120,000", "€13", "€17"]]);
    expect(document.querySelector(".price-table-card .example")?.textContent).toBe("Example");
    expect(document.querySelector(".year-offer")?.textContent).toBe("€275 a year. Pay for 11 months, get 12.");
    expect(document.querySelector(".month-offer")?.textContent).toBe("Or €25 a month, for at least 3 months. Paying yearly saves you €25.");
    const allowed = new Set(["€0", "€9", "€13", "€17", "€25", "€29", "€79", "€275"]);
    for (const screen of screens) {
      for (const [amount] of readFileSync(resolve(site, screen), "utf8").matchAll(/€\d+/g)) expect(allowed.has(amount)).toBe(true);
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