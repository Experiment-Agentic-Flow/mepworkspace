export const PROJECT_KEYWORD_SEARCH_FIELDS = [
  'company',
  'description',
  'name',
  'notes',
  'number',
  'primarymaterial',
] as const;

export type KeywordSearchField = (typeof PROJECT_KEYWORD_SEARCH_FIELDS)[number];

export const isKeywordSearchField = (
  value: string | null | undefined
): value is KeywordSearchField => {
  if (typeof value !== 'string') {
    return false;
  }

  return PROJECT_KEYWORD_SEARCH_FIELDS.includes(value as KeywordSearchField);
};

export interface KeywordSearch {
  value?: string | null;
  fields?: KeywordSearchField[] | null;
}
