import { StringLengthRule } from 'devextreme/ui/validation_engine';

export const defaultStringLengthRule: StringLengthRule = {
  type: 'stringLength'
};

export const createStringLengthRule = (options?: Partial<StringLengthRule>): StringLengthRule => {
  return { ...defaultStringLengthRule, ...options };
};
