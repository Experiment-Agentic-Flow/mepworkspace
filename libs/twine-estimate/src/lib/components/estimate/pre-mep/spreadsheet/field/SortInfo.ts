import { FieldInfoBase } from '../field/FieldInfo'

export enum SortCompareMode {
    Normal = 0,
    SmartNumber = 1
}

// minimum info on a sort
export interface SortInfo extends FieldInfoBase {
    descending: boolean;
    compareMode: SortCompareMode;
}

export interface SortCompare  {
    fieldName: string;
    descending: boolean;
    compareMode: SortCompareMode;
}

