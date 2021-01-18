export interface StringLengthRule {
  ignoreEmptyValue?: boolean;
  max?: number;
  message?: string;
  min?: number;
  trim?: boolean;
  type?: 'required' | 'numeric' | 'range' | 'stringLength' | 'custom' | 'compare' | 'pattern' | 'email' | 'async';
}

export const defaultStringLengthRule: StringLengthRule = {
  type: 'stringLength'
};

export const createStringLengthRule = (options?: Partial<StringLengthRule>): StringLengthRule => {
  return { ...defaultStringLengthRule, ...options };
};
