// Sort fields match backend API schema for workpackage search
export const WORKPACKAGE_SORT_FIELDS = [
  'createdat',
  'duedate',
  'fabricationstartdate',
  'name',
  'project.name',
  'status',
  'vdcduedate',
  'workshop.name',
] as const;

export type WorkPackageSortFieldKey = (typeof WORKPACKAGE_SORT_FIELDS)[number];

export type SortOrder = 'asc' | 'desc';

export interface SortField {
  field: WorkPackageSortFieldKey;
  order: SortOrder;
}

export const isWorkPackageSortFieldKey = (
  value: string | null | undefined
): value is WorkPackageSortFieldKey => {
  if (typeof value !== 'string') {
    return false;
  }

  return WORKPACKAGE_SORT_FIELDS.includes(value as WorkPackageSortFieldKey);
};
