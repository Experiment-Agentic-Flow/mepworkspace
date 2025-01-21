import { FieldInfoBase } from './fieldinfo'
import { DataType } from '@mescius/wijmo';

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
    InSetOfValues = 10,
    Between = 11,
    None = 12
}

// something like a WinEst condition member
export interface ConditionInfo extends FieldInfoBase {
    fieldName: string;
    fieldDisplayName: string;
    dataType: DataType;
    criteria: ConditionCriteria;
    matchCase: boolean; // for string data
    value: any;
    value2: any;    
    compareToOtherFieldName: string;
    // if you have an array of conditions, they get ANDed together.  If you want to OR this
    // condition to the previous condition in the array, set booleanOr to `true`
    booleanOr: boolean;
    not: boolean;
    setOfValues: (string | number | boolean | Date)[];
}
