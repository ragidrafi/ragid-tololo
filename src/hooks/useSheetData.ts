import { useQueries } from "@tanstack/react-query";
import { fetchCSV, type CSVRow } from "@/lib/sheets";
import { siteData } from "@/data/cms";

const SHEETS = {
  hero:     { url: "https://docs.google.com/spreadsheets/d/e/2PACX-1vRiZFtz9pzP50bTgbxugz5yKtncFPLrP5x4gFnMWTLf4_YrH6qdy5vpypJNI6ntOkZZ1Px6g3Ql7BSH/pub?gid=0&single=true&output=csv", hasHeaders: false },
  services: { url: "https://docs.google.com/spreadsheets/d/e/2PACX-1vRiZFtz9pzP50bTgbxugz5yKtncFPLrP5x4gFnMWTLf4_YrH6qdy5vpypJNI6ntOkZZ1Px6g3Ql7BSH/pub?gid=1532772295&single=true&output=csv", hasHeaders: true },
  projects: { url: "https://docs.google.com/spreadsheets/d/e/2PACX-1vRiZFtz9pzP50bTgbxugz5yKtncFPLrP5x4gFnMWTLf4_YrH6qdy5vpypJNI6ntOkZZ1Px6g3Ql7BSH/pub?gid=938675800&single=true&output=csv", hasHeaders: true },
  about:    { url: "https://docs.google.com/spreadsheets/d/e/2PACX-1vRiZFtz9pzP50bTgbxugz5yKtncFPLrP5x4gFnMWTLf4_YrH6qdy5vpypJNI6ntOkZZ1Px6g3Ql7BSH/pub?gid=981619803&single=true&output=csv", hasHeaders: true },
  footer:   { url: "https://docs.google.com/spreadsheets/d/e/2PACX-1vRiZFtz9pzP50bTgbxugz5yKtncFPLrP5x4gFnMWTLf4_YrH6qdy5vpypJNI6ntOkZZ1Px6g3Ql7BSH/pub?gid=1248903055&single=true&output=csv", hasHeaders: false },
  gallery:    { url: "https://docs.google.com/spreadsheets/d/e/2PACX-1vRiZFtz9pzP50bTgbxugz5yKtncFPLrP5x4gFnMWTLf4_YrH6qdy5vpypJNI6ntOkZZ1Px6g3Ql7BSH/pub?gid=153140412&single=true&output=csv", hasHeaders: true },
  industries: { url: "https://docs.google.com/spreadsheets/d/e/2PACX-1vRiZFtz9pzP50bTgbxugz5yKtncFPLrP5x4gFnMWTLf4_YrH6qdy5vpypJNI6ntOkZZ1Px6g3Ql7BSH/pub?gid=1051861158&single=true&output=csv", hasHeaders: true },
};

const STALE_TIME = 60 * 1000; // 1 minute

// --- Parsers that convert CSV rows into siteData shapes ---

function parseHero(rows: CSVRow[]) {
  const map: Record<string, string> = {};
  rows.forEach((r) => {
    const key = Object.values(r)[0];
    const val = Object.values(r)[1];
    if (key) map[key] = val ?? "";
  });
  return {
    lines: map.lines ?? siteData.hero.lines,
    buttonText: map.buttonText ?? siteData.hero.buttonText,
  };
}

function parseServices(rows: CSVRow[]) {
  return rows.map((r) => ({
    id: r.id || "",
    label: r.label || "",
    titleHe: r.titleHe || "",
    titleEn: r.titleEn || "",
    description: r.description || "",
    sections: [
      r.section1Title ? { subtitle: r.section1Title, text: r.section1Text || "" } : null,
      r.section2Title ? { subtitle: r.section2Title, text: r.section2Text || "" } : null,
      r.section3Title ? { subtitle: r.section3Title, text: r.section3Text || "" } : null,
    ].filter(Boolean) as { subtitle: string; text: string }[],
  }));
}

function parseProjects(rows: CSVRow[]) {
  return rows.map((r) => ({
    title: r.title || "",
    stat: r.stat || "",
    statLabel: r.statLabel || "",
    description: r.description || "",
    icon: r.icon || "Zap",
  }));
}


function parseAbout(rows: CSVRow[]) {
  return {
    sections: rows.map((r) => ({
      title: r.title || "",
      paragraphs: [r.paragraph1, r.paragraph2, r.paragraph3].filter(
        (p) => p && p.trim() !== ""
      ),
    })),
  };
}

function parseGallery(rows: CSVRow[]) {
  return rows
    .map((r) => {
      const values = Object.values(r);
      return {
        number: Number.parseInt(String(values[0] ?? ""), 10),
        text: (values[1] ?? "").trim(),
      };
    })
    .filter(
      (item) =>
        !Number.isNaN(item.number) &&
        item.number >= 1 &&
        item.number <= siteData.gallery.length &&
        item.text.length > 0
    )
    .sort((a, b) => a.number - b.number);
}

function parseIndustries(rows: CSVRow[]) {
  return rows.map((r) => ({
    icon: r.icon || "Zap",
    title: r.title || "",
    description: r.description || "",
  }));
}

function parseFooter(rows: CSVRow[]) {
  const map: Record<string, string> = {};
  rows.forEach((r) => {
    const key = Object.values(r)[0];
    const val = Object.values(r)[1];
    if (key) map[key] = val ?? "";
  });
  return {
    ...siteData.footer,
    phone: map.phone ?? siteData.footer.phone,
    email: map.email ?? siteData.footer.email,
    address: map.address ?? siteData.footer.address,
    linkedin: map.linkedin ?? siteData.footer.linkedin,
    pharmaWebsite: map.pharmaWebsite ?? siteData.footer.pharmaWebsite,
    copyright: map.copyright ?? siteData.footer.copyright,
  };
}

export type SiteData = typeof siteData;

export function useSheetData(): SiteData {
  const keys = Object.keys(SHEETS) as (keyof typeof SHEETS)[];

  const results = useQueries({
    queries: keys.map((key) => ({
      queryKey: ["sheet", key],
      queryFn: () => fetchCSV(SHEETS[key].url, SHEETS[key].hasHeaders),
      staleTime: STALE_TIME,
      retry: 1,
    })),
  });

  // Build a map of successfully fetched data
  const dataMap: Record<string, CSVRow[] | undefined> = {};
  keys.forEach((key, i) => {
    dataMap[key] = results[i].data;
  });

  const parsedGallery = dataMap.gallery ? parseGallery(dataMap.gallery) : [];

  return {
    header: siteData.header, // stays static
    hero: dataMap.hero ? parseHero(dataMap.hero) : siteData.hero,
    services: dataMap.services && dataMap.services.length > 0 ? parseServices(dataMap.services) : siteData.services,
    projects: dataMap.projects && dataMap.projects.length > 0 ? parseProjects(dataMap.projects) : siteData.projects,
    industries: dataMap.industries && dataMap.industries.length > 0 ? parseIndustries(dataMap.industries) : siteData.industries,
    clients: siteData.clients, // stays static
    gallery: parsedGallery.length > 0
      ? siteData.gallery.map((fallback) => {
          const sheetItem = parsedGallery.find((g) => g.number === fallback.number);
          return sheetItem ? { ...fallback, text: sheetItem.text } : fallback;
        })
      : siteData.gallery,
    about: dataMap.about && dataMap.about.length > 0 ? parseAbout(dataMap.about) : siteData.about,
    contact: siteData.contact, // stays static
    footer: dataMap.footer ? parseFooter(dataMap.footer) : siteData.footer,
  };
}
