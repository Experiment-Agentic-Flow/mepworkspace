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

export interface Item {
    id: string;
    description: string;
    assignWbsItemByWbsTypeCode: (wbsTypeCode: string, wbsItem: WbsItem) => void;    
    getWbsItemByWbsTypeCode: (wbsTypeCode: string) => WbsItem;
    hasWbsItemByWbsTypeCode: (wbsTypeCode: string) => boolean;
}

