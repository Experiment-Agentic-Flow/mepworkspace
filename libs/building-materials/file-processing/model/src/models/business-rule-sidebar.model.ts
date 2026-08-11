import { INPUT_MODE, SIDEBAR_MODE } from '../constants/business-rule-sidebar.constant';

export type BusinessRuleSidebarMode = (typeof SIDEBAR_MODE)[keyof typeof SIDEBAR_MODE];
export type BusinessRuleInputMode = (typeof INPUT_MODE)[keyof typeof INPUT_MODE];

export interface BusinessRuleFormData {
  formula: string | null;
  description: string | null;
}

export interface BusinessRuleSubmitEvent {
  targetField: string;
  formula: string | null;
  description: string | null;
  saveAsNew: boolean;
}
