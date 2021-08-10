import { RequiredRule } from 'devextreme/ui/validation_engine';

export const defaultRequiredRule: RequiredRule = {
  type: 'required'
};

export const createRequiredRule = (options?: Partial<RequiredRule>): RequiredRule => {
  return { ...defaultRequiredRule, ...options };
};
