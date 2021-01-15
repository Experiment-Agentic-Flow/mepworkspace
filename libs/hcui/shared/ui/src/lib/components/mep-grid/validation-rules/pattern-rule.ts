export interface PatternRule {
    ignoreEmptyValue?: boolean;
    message?: string;
    pattern?: RegExp | string;
    type?: 'required' | 'numeric' | 'range' | 'stringLength' | 'custom' | 'compare' | 'pattern' | 'email' | 'async';
}

export const defaultPatternRule: PatternRule = {
  type: 'pattern'
};

export const createPatternRule = (options?: Partial<PatternRule>): PatternRule => {
  return { ...defaultPatternRule, ...options };
};