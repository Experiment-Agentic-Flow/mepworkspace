import { FieldInfoBase } from '../field/FieldInfo'
import { DataType } from '../field/DataType';

export enum ConditionCriteria {
    LessThan = 0,
    LessThanOrEqualTo = 1,
    EqualTo = 2,
    GreaterThanOrEqualTo = 3,
    GreaterThan = 4,
    NotEqualTo = 5,
    Contains = 6,
    BeginsWith = 7,
    EndsWith = 8,
    IsAssigned = 9,
    InSetOfValues = 10
}

// something like a WinEst condition member
export interface ConditionInfo extends FieldInfoBase {
    fieldName: string;
    fieldDisplayName: string;
    dataType: DataType;
    criteria: ConditionCriteria;
    matchCase: boolean; // for string data
    value: any;
    compareToOtherFieldName: string;
    booleanOr: boolean;
    not: boolean;
}
