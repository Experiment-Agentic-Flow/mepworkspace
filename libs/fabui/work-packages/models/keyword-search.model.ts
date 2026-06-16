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

export const isKeywordSearchField = (value: string | null | undefined): value is KeywordSearchField => {
  if (typeof value !== 'string') {
    return false;
  }

  return WORKPACKAGE_KEYWORD_SEARCH_FIELDS.includes(value as KeywordSearchField);
};
