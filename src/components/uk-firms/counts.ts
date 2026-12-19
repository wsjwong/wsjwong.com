import data from "./ons.json";

// ONS UK business, Table 4, March 2021–26. Counts by SIC 2007 class:
// 0–4 people, followed by cumulative counts for 5+, 10+, 20+ and 50+.
export const firms: Record<string, { name: string; years: number[][] }> = data;
export const examples = {
  "8551": "Sports instruction",
  "9602": "Hair & beauty",
  "8553": "Driving schools",
  "6201": "Programming",
  "7022": "Management consulting",
  "6202": "IT consulting",
};

export function smallFirms(...codes: string[]) {
  return firms[codes[0]].years.map((_, i) =>
    codes.reduce((total, code) => total + firms[code].years[i][0], 0)
  );
}

// Programming, publishing of computer games and other software publishing.
export const software = smallFirms("6201", "5821", "5829");
export const format = (n: number) => n.toLocaleString("en-GB");
export const signed = (n: number) => (n > 0 ? "+" : n < 0 ? "−" : "") + format(Math.abs(n));
