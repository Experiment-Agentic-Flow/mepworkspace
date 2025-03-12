import { DataType } from '@mescius/wijmo';
import { FieldInfoBase } from './field-info-base';
import { ConditionCriteria } from './condition-criteria';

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