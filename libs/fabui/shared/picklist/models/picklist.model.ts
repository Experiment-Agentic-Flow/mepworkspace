export type PickListName =
  | 'Status'
  | 'Priority'
  | 'ProjectType'
  | 'MaterialType'
  | 'ShopOption'
  | 'ProjectSortOption'
  | 'BuildingType'
  | 'MaterialOption'
  | 'Country'
  | 'LocationRegion'
  | 'ContractType'
  | (string & {});

export interface AuditInfo {
  timestamp?: string;
  trimbleId?: string | null;
  email?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  fullName?: string | null;
}

export interface PickListItem {
  value?: string | null;
  label?: string | null;
}

export interface PickList {
  name?: string | null;
  items?: PickListItem[] | null;
  createInfo?: AuditInfo;
  updateInfo?: AuditInfo;
}

export interface GetPicklistValuesResponse {
  picklists?: PickList[] | null;
}
