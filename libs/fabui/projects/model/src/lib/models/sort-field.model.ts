export const PROJECT_SORT_FIELDS = [
  'actualcompletion',
  'assignedshop',
  'company',
  'createdat',
  'description',
  'estimatedcompletion',
  'generalcontractor.name',
  'jobsitecity',
  'jobsitecountry',
  'jobsitepostalcode',
  'jobsitestateprovince',
  'name',
  'notes',
  'number',
  'prefix',
  'primarymaterial',
  'priority',
  'projectmaterialtype',
  'projecttype',
  'sequence',
  'startdate',
  'status',
  'suffix',
  'updatedat',
] as const;

export type SortFieldKey = (typeof PROJECT_SORT_FIELDS)[number];

export type SortOrder = 'asc' | 'desc';

export interface SortField {
  field: SortFieldKey;
  order: SortOrder;
}

export const isSortFieldKey = (value: string | null | undefined): value is SortFieldKey => {
  if (typeof value !== 'string') {
    return false;
  }

  return PROJECT_SORT_FIELDS.includes(value as SortFieldKey);
};
