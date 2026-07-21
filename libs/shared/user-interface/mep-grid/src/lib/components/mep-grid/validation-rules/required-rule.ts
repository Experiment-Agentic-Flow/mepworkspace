import { RequiredRule } from 'devextreme/ui/validation_rules';

export const defaultRequiredRule: RequiredRule = {
  type: 'required',
};

export const createRequiredRule = (options?: Partial<RequiredRule>): RequiredRule => {
  return { ...defaultRequiredRule, ...options };
};
