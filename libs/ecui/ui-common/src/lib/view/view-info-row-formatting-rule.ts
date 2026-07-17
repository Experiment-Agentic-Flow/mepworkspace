import { ViewConditionInfo } from './view-condition-info';

export interface ViewInfoRowFormattingRule {
  conditions: ViewConditionInfo[];
  matchColumnFieldNames: string[];
  format: string;
}
