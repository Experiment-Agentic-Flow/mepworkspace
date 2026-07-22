import { CompareRule } from 'devextreme/ui/validation_rules';

export const defaultCompareRule: CompareRule = {
  type: 'compare',
};

export const createCompareRule = (options?: Partial<CompareRule>): CompareRule => {
  return { ...defaultCompareRule, ...options };
};
