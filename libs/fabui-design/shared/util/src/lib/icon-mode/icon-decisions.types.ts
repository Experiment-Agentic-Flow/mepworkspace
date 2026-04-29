/** Shape of `accepted-icon-decisions.json` shipped with mapping logic. */
export interface IconDecisionRow {
  section: string;
  functionality?: string;
  currentIcon: string;
  selectedIcon: string;
  selectedFrom?: string;
  usage?: string;
  files?: string[];
  notes?: string;
}

export interface IconDecisionPayload {
  generatedAt?: string;
  source?: string;
  acceptedCount?: number;
  totalRows?: number;
  decisions: IconDecisionRow[];
}
