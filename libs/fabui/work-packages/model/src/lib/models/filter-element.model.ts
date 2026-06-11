export interface FilterElement {
  field?: string;
  operator?: string;
  values?: unknown[];
  group?: string;
  conditions?: FilterElement[];
}
