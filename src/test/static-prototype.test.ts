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
      return record?.innerHTML.replace(/ data-out="\w+"/g, "");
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

  it("ships the fifteen screens without form submissions, and one script only on pricing", () => {
    expect(readdirSync(site).filter((name) => name.endsWith(".html")).sort()).toEqual([...screens].sort());
    for (const screen of screens) {
      const html = readFileSync(resolve(site, screen), "utf8");
      expect(html).not.toMatch(/<form\b|\son\w+\s*=|javascript:/i);
      const scripts = Array.from(html.matchAll(/<script\b[^>]*>/gi)).map((match) => match[0]);
      const allowedScripts: Record<string, string[]> = { "pricing.html": ['<script src="assets/pricing.js" defer>'], "index.html": ['<script src="assets/demo.js" defer>'] };
      expect(scripts).toEqual(allowedScripts[screen] ?? []);
    }
    expect(readdirSync(resolve(site, "assets")).filter((name) => name.endsWith(".js"))).toEqual(["demo.js", "pricing.js"]);
    for (const script of ["pricing.js", "demo.js"]) {
      expect(readFileSync(resolve(site, "assets", script), "utf8")).not.toMatch(/https?:|import\s|require\(|fetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|cookie\b|indexedDB/);
    }
  });

  it("keeps navigation relative and points every unfinished destination to an existing screen", () => {
    for (const screen of screens) {
      const document = new DOMParser().parseFromString(readFileSync(resolve(site, screen), "utf8"), "text/html");
      for (const link of document.querySelectorAll("a[href]")) {
        const href = link.getAttribute("href") ?? "";
        if (href.startsWith("#") || href.startsWith("mailto:")) continue;
        if (href.startsWith("ro/") && screen !== "journey.html") {
          expect(link.textContent).toBe("RO");
        } else {
          expect(href).toMatch(/^(?:ro\/)?[^/:]+\.html(?:#[\w-]+)?$/);
        }
        const [file, anchor] = href.split("#");
        expect(existsSync(resolve(site, file ?? ""))).toBe(true);
        if (anchor) {
          const target = new DOMParser().parseFromString(readFileSync(resolve(site, file ?? ""), "utf8"), "text/html");
          expect(target.getElementById(anchor)).not.toBeNull();
        }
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
        if (["index.html", "check.html", "check-report.html", "pricing.html", "move.html", "tested.html", "support.html"].includes(screen)) expect(menu.shift()).toBe(`RO>ro/${screen}`);
        expect(menu).toEqual(["Pricing>pricing.html", "Move from another tool>move.html", "How we test it>tested.html", "Start free>signup.html", "Log in>day-30.html", "Write to us →>support.html", "hello@optcount.com>mailto:hello@optcount.com"]);
      } else {
        expect(menu).toEqual([]);
        expect(document.querySelectorAll("header a")).toHaveLength(1);
      }
    }
  });

  it("shows the supplied slider prices at each checked number of visitors", () => {
    const parsed = new DOMParser().parseFromString(readFileSync(resolve(site, "pricing.html"), "utf8"), "text/html");
    document.body.innerHTML = parsed.body.innerHTML;
    const text = (id: string) => document.getElementById(id)?.textContent;
    expect([text("slide-count"), text("self-price"), text("done-price"), text("double-price")]).toEqual(["120,000", "€13", "€29", "€17 a month, on Starter"]);
    new Function(readFileSync(resolve(site, "assets/pricing.js"), "utf8"))();
    const slider = document.getElementById("visitors") as HTMLInputElement;
    const at = (stop: number) => {
      slider.value = String(stop);
      slider.dispatchEvent(new Event("input"));
      return [text("slide-count"), text("self-price"), text("self-plan"), text("done-price"), text("double-price")];
    };
    expect(at(0)).toEqual(["10,000", "€0", "a month, on Free", "€25", "€9 a month, on Starter"]);
    expect(at(5)).toEqual(["60,000", "€9", "a month, on Starter", "€25", "€13 a month, on Starter"]);
    expect(at(10)).toEqual(["120,000", "€13", "a month, on Starter", "€29", "€17 a month, on Starter"]);
    expect(at(18)).toEqual(["1,000,000", "€45", "a month, on Starter", "€61", "€97 a month, on Pro"]);
    expect(slider.getAttribute("aria-valuetext")).toBe("1,000,000 visitors a month");
    document.body.innerHTML = "";
  });

  it("keeps the managed offer and prints no price outside the supplied list", () => {
    const document = new DOMParser().parseFromString(readFileSync(resolve(site, "pricing.html"), "utf8"), "text/html");
    expect(document.querySelector(".year-offer")?.textContent).toBe("€275 a year. Pay for 11 months, get 12.");
    expect(document.querySelector(".month-offer")?.textContent).toBe("Or €25 a month, for at least 3 months. Paying yearly saves you €25.");
    expect(document.querySelector(".month-offer + p")?.textContent).toBe("Up to 100,000 visitors a month. Each extra 100,000 costs €4 a month.");
    expect(document.querySelector(".plan-prices")?.textContent).toBe("Free, €0. Starter, €9 a month. Or €90 a year: two months free.");
    expect(document.querySelector(".rules li")?.textContent).toBe("Over the limit, the banner stays on, with the free plan's features until the next month.");
    expect(readFileSync(resolve(site, "setup-install.html"), "utf8")).toContain("<p>We install it and look after it for €275 a year.</p><p>Up to 100,000 visitors a month.</p>");
    const allowed = new Set(["€0", "€4", "€9", "€13", "€17", "€25", "€29", "€79", "€90", "€275", "€290", "€790"]);
    for (const screen of screens) {
      for (const [amount] of readFileSync(resolve(site, screen), "utf8").matchAll(/€\d+/g)) expect(allowed.has(amount)).toBe(true);
    }
  });

  it("ships the Romanian home page with its own menu, an example-only WhatsApp line and working language links", () => {
    const html = readFileSync(resolve(site, "ro/index.html"), "utf8");
    const document = new DOMParser().parseFromString(html, "text/html");
    expect(document.documentElement.getAttribute("lang")).toBe("ro");
    expect(html).not.toMatch(/[şţŞŢ]/);
    expect(html).not.toMatch(/<form\b|\son\w+\s*=|javascript:|wa\.me|whatsapp\.com|tel:|https?:/i);
    expect(Array.from(html.matchAll(/<script\b[^>]*>/gi)).map((match) => match[0])).toEqual(['<script src="../assets/demo.js" defer>']);
    expect(document.querySelectorAll("h1")).toHaveLength(1);
    const menu = Array.from(document.querySelectorAll('nav[aria-label="Meniu pentru telefon"] a')).map((link) => `${link.textContent?.replace(/\s+/g, " ").trim()}>${link.getAttribute("href")}`);
    expect(menu).toEqual(["EN>../index.html", "Prețuri>pricing.html", "Ai deja alt banner?>move.html", "Cum testăm>tested.html", "Începe gratuit>../signup.html", "Intră în cont>../day-30.html", "WhatsApp07•• ••• •••Exemplu>support.html", "Scrie-ne →>support.html", "hello@optcount.com>mailto:hello@optcount.com"]);
    expect(document.querySelector(".menu-whatsapp .example")?.textContent).toBe("Exemplu");
    expect(document.querySelector(".menu-company")?.textContent).toBe("STAR PLUS EVENTS SRL, BucureștiCUI RO24208379Contul și instalarea sunt încă în engleză.");
    expect(html.replace(/<svg[\s\S]*?<\/svg>|RO24208379|2026|14:07|10\.000|60\.000|120\.000/g, "")).not.toMatch(/\d{4,}/);
    for (const link of document.querySelectorAll("a[href]")) {
      const href = link.getAttribute("href") ?? "";
      if (href.startsWith("#") || href.startsWith("mailto:")) continue;
      if (href === "index.html") continue;
      expect(href).toMatch(/^(?:\.\.\/)?[^/:]+\.html(?:#[\w-]+)?$/);
      const [file, anchor] = href.split("#");
      expect(existsSync(resolve(site, "ro", file ?? ""))).toBe(true);
      if (anchor) {
        const target = new DOMParser().parseFromString(readFileSync(resolve(site, "ro", file ?? ""), "utf8"), "text/html");
        expect(target.getElementById(anchor)).not.toBeNull();
      }
      if (href === "../index.html") {
        expect(link.textContent).toBe("EN");
        continue;
      }
      const noted = link.textContent?.includes("în engleză") || link.nextElementSibling?.textContent === "în engleză" || link.closest("nav")?.textContent?.includes("în engleză") || link.closest(".hero-copy, .closing-box, .section-grid > div")?.querySelector(".en-line")?.textContent === "Contul și instalarea sunt încă în engleză.";
      if (["../signup.html", "../day-30.html"].includes(href)) expect(noted).toBe(true);
    }
    const english = new DOMParser().parseFromString(readFileSync(resolve(site, "index.html"), "utf8"), "text/html");
    expect(Array.from(english.querySelectorAll('a[href="ro/index.html"]')).map((link) => link.textContent)).toEqual(["RO", "RO", "RO"]);
    expect(Array.from(document.querySelectorAll('a[href="../index.html"]')).map((link) => link.textContent)).toEqual(["EN", "EN", "EN"]);
    expect(document.querySelector("nav[aria-label=\"Meniu pentru telefon\"] > :first-child")?.textContent).toBe("EN / RO");
    expect(english.querySelector("nav[aria-label=\"Mobile navigation\"] > :first-child")?.textContent).toBe("EN / RO");
    expect(readdirSync(site).filter((name) => name.endsWith(".html") && readFileSync(resolve(site, name), "utf8").includes("menu-lang")).sort()).toEqual(["index.html", "check.html", "check-report.html", "pricing.html", "move.html", "tested.html", "support.html"].sort());
    const order = (page: Document) => Array.from(page.querySelectorAll("main > section")).map((section) => section.className);
    expect(order(document)).toEqual(order(english));
  });

  it.each([
    ["index.html", "allowed", "not allowed"],
    ["ro/index.html", "permis", "refuzat"],
  ])("changes the example record on %s to the choice made in the banner", (file, yes, no) => {
    const parsed = new DOMParser().parseFromString(readFileSync(resolve(site, file), "utf8"), "text/html");
    document.documentElement.lang = parsed.documentElement.lang;
    document.body.innerHTML = parsed.body.innerHTML;
    const view = window as unknown as Record<string, unknown>;
    view["matchMedia"] = () => ({ matches: true });
    view["IntersectionObserver"] = class { observe() {} };
    if (!("innerText" in HTMLElement.prototype)) Object.defineProperty(HTMLElement.prototype, "innerText", { get(this: HTMLElement) { return this.textContent; }, configurable: true });
    new Function(readFileSync(resolve(site, "assets/demo.js"), "utf8"))();
    const press = (name: string) => document.querySelector<HTMLElement>(`[data-act="${name}"]`)?.click();
    const shown = () => ["statistics", "ads"].map((name) => document.querySelector(`[data-out="${name}"]`)?.textContent);
    const banner = document.querySelector<HTMLElement>(".consent");
    expect(shown()).toEqual([yes, no]);
    press("accept");
    expect(shown()).toEqual([yes, yes]);
    expect(banner?.hidden).toBe(true);
    press("reopen");
    expect(banner?.hidden).toBe(false);
    press("reject");
    expect(shown()).toEqual([no, no]);
    press("reopen");
    press("customize");
    const ads = document.querySelector<HTMLInputElement>('[data-cat="ads"]');
    if (ads) ads.checked = true;
    press("save");
    expect(shown()).toEqual([no, yes]);
    expect(document.querySelector(".record-time")?.textContent).toMatch(/^\d\d:\d\d · shop\.example$/);
    document.body.innerHTML = "";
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