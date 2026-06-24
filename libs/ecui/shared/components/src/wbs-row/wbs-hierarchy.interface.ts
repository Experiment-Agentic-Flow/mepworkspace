export interface WbsHierarchy {
  id: string;
  code: string;
  name: string;
  wbsTypes: WbsType[];
}

export interface WbsType {
  id: string;
  code: string;
  name: string;
  unassignedWbsItem?: WbsItem;
  wbsItems: WbsItem[];
  wbsHierarchy: WbsHierarchy;
}

export interface WbsItem {
  id: string;
  code: string;
  name: string;
  unit: string;
  isUnassignedWbsItem: boolean;
  keyQuantityType: string;
  wbsType: WbsType;
  parentWbsItem?: WbsItem;
}
