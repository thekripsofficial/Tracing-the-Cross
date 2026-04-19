export interface ConfessionSection {
  ref: string;      // "Chapter 1" | "Q. 1–2" | "Article 1"
  title: string;    // "Of the Holy Scripture"
  summary: string;  // section summary / paraphrase
}

export interface ConfessionDocument {
  id: string;
  title: string;
  shortTitle: string;
  year: number;
  tradition: string;
  sourceUrl: string;
  summary: string;
  sections: ConfessionSection[];
}
