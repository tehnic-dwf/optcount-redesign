import { readFileSync, readdirSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const site = resolve("public/site");
const translated = ["check.html", "check-report.html", "pricing.html", "move.html", "tested.html", "support.html", "support-reply.html"];
const accountScreens = ["signup.html", "setup-banner.html", "setup-install.html", "setup-done.html", "day-30.html", "leave.html"];
const allTranslated = [...translated, ...accountScreens];
const parse = (file: string) => new DOMParser().parseFromString(readFileSync(resolve(site, file), "utf8"), "text/html");

describe("Bilingual static prototype", () => {
  it("ships all fourteen authorised Romanian files with the existing main structure", () => {
    expect(readdirSync(resolve(site, "ro")).filter((file) => file.endsWith(".html")).sort()).toEqual(["index.html", ...allTranslated].sort());
    for (const file of allTranslated) {
      const ro = parse(`ro/${file}`);
      const en = parse(file);
      expect(ro.documentElement.lang).toBe("ro");
      expect(Array.from(ro.querySelectorAll("main *")).map((el) => [el.tagName, el.className])).toEqual(Array.from(en.querySelectorAll("main *")).map((el) => [el.tagName, el.className]));
      expect(ro.querySelectorAll("h1")).toHaveLength(1);
      expect(ro.querySelectorAll("form, script")).toHaveLength(file === "pricing.html" ? 1 : 0);
      if (file === "pricing.html") expect(ro.querySelector("script")?.getAttribute("src")).toBe("../assets/pricing.js");
      expect(ro.querySelectorAll(".header-check").length).toBe(en.querySelectorAll(".header-check").length);
      const count = file === "support-reply.html" || accountScreens.includes(file) ? 1 : 3;
      expect(ro.querySelectorAll(`.lang a[href="../${file}"]`)).toHaveLength(count);
      expect(en.querySelectorAll(`.lang a[href="ro/${file}"]`)).toHaveLength(count);
      if (accountScreens.includes(file)) {
        expect(ro.querySelectorAll("header a")).toHaveLength(1);
        expect(en.querySelectorAll("header a")).toHaveLength(1);
        expect(ro.querySelectorAll("header .lang")).toHaveLength(0);
      }
    }
  });

  it("resolves every Romanian link and anchor, retaining the single shared map", () => {
    for (const file of ["index.html", ...allTranslated]) {
      const ro = parse(`ro/${file}`);
      for (const link of ro.querySelectorAll("a[href]")) {
        const href = link.getAttribute("href") ?? "";
        if (href.startsWith("mailto:") || href.startsWith("#")) continue;
        expect(href).toMatch(/^(?:\.\.\/)?[\w-]+\.html(?:#[\w-]+)?$/);
        const [path, anchor] = href.split("#");
        expect(existsSync(resolve(site, "ro", path ?? ""))).toBe(true);
        if (anchor) expect(parse(`ro/${path}`).getElementById(anchor)).not.toBeNull();
      }
      expect(ro.querySelector('.footer-nav a[href="../journey.html"]')).not.toBeNull();
      for (const link of ro.querySelectorAll('a[href^="../"]:not([lang="en"])')) {
        expect(link.getAttribute("href")).toBe("../journey.html");
      }
      expect(ro.querySelectorAll(".en-line, p:empty:not([role=\"status\"])")).toHaveLength(0);
    }
    const map = parse("journey.html");
    expect(map.querySelectorAll(".path-card")).toHaveLength(4);
    expect(map.querySelectorAll(".path-steps li")).toHaveLength(23);
    expect(map.querySelectorAll('.map-step[lang="en"]')).toHaveLength(23);
    expect(map.querySelectorAll('.map-step[lang="ro"]')).toHaveLength(23);
    for (const link of map.querySelectorAll('.map-step[lang="ro"] a')) expect(existsSync(resolve(site, link.getAttribute("href") ?? ""))).toBe(true);
    expect(map.querySelectorAll('.map-step[lang="ro"] a')).toHaveLength(23);
    expect(map.querySelectorAll(".map-pending-name")).toHaveLength(0);
    for (const row of map.querySelectorAll(".path-steps li")) {
      expect(row.querySelector('.map-step[lang="ro"] a')?.getAttribute("href")).toBe("ro/" + row.querySelector('.map-step[lang="en"] a')?.getAttribute("href"));
    }
  });

  it("keeps the followed Romanian record identical from home through installation, day 30 and leaving", () => {
    const records = ["index.html", "setup-done.html", "day-30.html", "leave.html"].map((file) => {
      const record = parse(`ro/${file}`).querySelector('[aria-label="Exemplu de dovadă"]');
      expect(record).not.toBeNull();
      expect(record?.querySelector("time")?.getAttribute("datetime")).toBe("2026-12-01T14:07");
      expect(Array.from(record?.querySelectorAll("dd") ?? []).map((el) => el.textContent)).toEqual(["permis", "refuzat", "1", "/cos"]);
      return record?.innerHTML.replace(/ data-out="\w+"/g, "");
    });
    expect(records[1]).toBe(records[0]);
    expect(records[2]).toBe(records[0]);
    expect(records[3]).toBe(records[0]);
  });

  it("formats all nineteen slider stops in Romanian with the same prices as English", () => {
    const results: Record<string, string[][]> = {};
    for (const lang of ["en", "ro"]) {
      document.documentElement.lang = lang;
      document.body.innerHTML = parse(lang === "ro" ? "ro/pricing.html" : "pricing.html").body.innerHTML;
      new Function(readFileSync(resolve(site, "assets/pricing.js"), "utf8"))();
      const slider = document.getElementById("visitors") as HTMLInputElement;
      const output: string[][] = [];
      for (let stop = 0; stop <= 18; stop++) {
        slider.value = String(stop);
        slider.dispatchEvent(new Event("input"));
        output.push(["slide-count", "self-price", "self-plan", "done-price", "double-price"].map((id) => document.getElementById(id)?.textContent ?? ""));
        expect(slider.getAttribute("aria-valuetext")).toBe((document.getElementById("slide-count")?.textContent ?? "") + (lang === "ro" ? " de vizitatori pe lună" : " visitors a month"));
      }
      results[lang] = output;
    }
    expect(results["ro"]?.[10]).toEqual(["120.000", "13 €", "pe lună, cu planul Starter", "29 €", "17 € pe lună, cu planul Starter"]);
    expect(results["ro"]?.[0]?.[2]).toBe("pe lună, cu planul gratuit");
    for (let stop = 0; stop <= 18; stop++) {
      const en = results["en"]?.[stop] ?? [];
      const ro = results["ro"]?.[stop] ?? [];
      expect(ro[0]?.replaceAll(".", "")).toBe(en[0]?.replaceAll(",", ""));
      for (const column of [1, 3, 4]) expect(ro[column]?.match(/\d+/)?.[0]).toBe(en[column]?.match(/\d+/)?.[0]);
    }
    document.documentElement.lang = "en";
    document.body.innerHTML = "";
  });
});