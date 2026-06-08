// Keyword search fields match backend API schema for workpackage search
export const WORKPACKAGE_KEYWORD_SEARCH_FIELDS = [
  'description',
  'name',
  'project.name',
  'status',
  'workshop.name',
] as const;

export type KeywordSearchField = (typeof WORKPACKAGE_KEYWORD_SEARCH_FIELDS)[number];

export interface KeywordSearch {
  value?: string | null;
  fields?: KeywordSearchField[] | null;
}
