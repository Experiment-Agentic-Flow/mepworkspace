// import { WbsHierarchy, WbsType, WbsItem } from "./wbs-hierarchy-type-item";

// type WbsHierarchyLike = WbsHierarchy;
// type WbsTypeLike = WbsType;
// type WbsItemLike = WbsItem;

// export { WbsHierarchyLike, WbsTypeLike, WbsItemLike };

// Gone!  But left the above import/export stuff during transitional cleanup
//
/*
import { RepositoryById } from "@twineworkspace/utils-common";
import { WbsTypeFlags } from './WbsTypeFlags'
import { WbsItemFlags } from './WbsItemFlags'
import { Estimate } from "./Estimate";

interface HasQuantityEtc {
     quantity: number;
     unit: string;
     unitCost: number;
     total: number;
}

interface HasRecalcOnFieldChange {
     recalcOnFieldChange: (fieldName: string, oldValue: any, newValue: any) => object;
}

interface HasCodeAndName {
    code: string;
    name: string;
}

interface HasTitle {
    title: string;
}

// we have problems with circular references.  WbsItems have a WbsType, and WbsTypes contain a list of WbsItems, etc.  
// One solution is using interfaces, and that is what we are doing for the moment 

export interface WbsItemLike extends HasQuantityEtc, HasCodeAndName, HasRecalcOnFieldChange, HasTitle {
    id: string;
    isDeleted: boolean;    
    isAlternateActive: boolean;
    isAlternateChildrenExclusive: boolean;
    parentWbsItem: WbsItemLike;
    parentWbsItemId: string;
    wbsType: WbsTypeLike;    
    wbsTypeId: string;
    estimateId: string;
    estimate: Estimate;
    wbsItemFlags: WbsItemFlags;
    isUnassignedWbsItem: boolean;
    typeDisplayName: string;
    costTypeTotals: object;
    clearWbsItemTotal: () => void;
    addToWbsItemCostTypeTotals: (code: string, valueToAdd: number) => void;
    toDto: (sparse?: boolean) => object;
    toJSON: () => object;
}

export interface WbsTypeLike extends HasCodeAndName, HasTitle {
    id: string;
    order: number;
    parentWbsType: WbsTypeLike;
    parentWbsTypeId: string;    
    wbsItems: RepositoryById<WbsItemLike>;
    wbsTypeFlags: WbsTypeFlags;
    wbsHierarchy: WbsHierarchyLike;
    wbsHierarchyId: string;
    estimateId: string;
    wbsTypeClient: number,
    clientId: string,
    wbsItemsHaveCodes: boolean;
    codeIsKey: boolean;
    nameIsKey: boolean;
    isOnline: boolean;
    isKeyType: boolean;
    isJobCostCategoryType: boolean;
    unassignedWbsItem: WbsItemLike;
    unassignedWbsItemName: string;
    
    typeDisplayName: string;
    getAllChildren: (typeId: string) => WbsItemLike[];
    toDto: (sparse?: boolean) => object;
    fromDto: (dto: object, sparse?: boolean) => void;    
    toJSON: () => object;
}

export interface WbsHierarchyLike extends HasCodeAndName {
    id: string;
    wbsTypes: WbsTypeLike[];
    estimateId: string;

    wbsTypeClient: number,
    isOnline: boolean;
    typeDisplayName: string;
    getAllChildren: (typeId: string) => WbsTypeLike[];
    toDto: (sparse?: boolean) => object;
    fromDto: (dto: object, sparse?: boolean) => void;    
}
*/