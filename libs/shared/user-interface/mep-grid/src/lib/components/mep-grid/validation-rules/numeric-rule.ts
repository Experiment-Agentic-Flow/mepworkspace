import { NumericRule } from 'devextreme/ui/validation_rules';

export const defaultNumericRule: NumericRule = {
  type: 'numeric',
};

export const createNumericRule = (options?: Partial<NumericRule>): NumericRule => {
  return { ...defaultNumericRule, ...options };
};
