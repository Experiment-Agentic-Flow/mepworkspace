import { WbsTypeClients } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { Enumerable } from '@hcworkspace/ecui/utils-common';

// these interfaces help bridge between the estimate classes and the cost library classes

export interface WbsType {
  id: string;
  code: string;
  name: string;
  order: number;
  wbsHierarchy: WbsHierarchy;
  wbsItems: Enumerable<WbsItem>;
  isJobCostCategory: boolean;
  isOnline: boolean;
  isDefault: boolean;
  wbsTypeClient: WbsTypeClients;
  clientId: string;
  parentWbsType?: WbsType;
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

export interface WbsHierarchy {
  id: string;
  code: string;
  name: string;
  isOnline: boolean;
  wbsTypeClient: WbsTypeClients;
  clientId: string;
  wbsTypes: Enumerable<WbsType>;
}
