import { FieldInfoBase } from './FieldInfo'

export enum SortCompareMode {
    Normal = 0,
    NonSmartNumber = 1,
    NonLocale = 2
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

