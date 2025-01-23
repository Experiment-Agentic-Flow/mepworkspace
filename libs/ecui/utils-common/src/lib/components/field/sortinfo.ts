import { DataType } from '@mescius/wijmo';
import { FieldInfoBase } from './fieldinfo'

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
    dataType: DataType;
    descending: boolean;
    compareMode: SortCompareMode;
}

