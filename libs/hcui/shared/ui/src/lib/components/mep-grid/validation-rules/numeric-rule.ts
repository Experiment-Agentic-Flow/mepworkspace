export interface NumericRule {
    ignoreEmptyValue?: boolean;
    message?: string;
    type?: 'required' | 'numeric' | 'range' | 'stringLength' | 'custom' | 'compare' | 'pattern' | 'email' | 'async';
}

export const defaultNumericRule: NumericRule = {
  type: 'numeric'
};

export const createNumericRule = (options?: Partial<NumericRule>): NumericRule => {
  return { ...defaultNumericRule, ...options };
};