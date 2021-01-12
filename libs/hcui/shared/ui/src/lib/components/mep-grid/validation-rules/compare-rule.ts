export interface CompareRule {
  comparisonTarget?: () => any;
  comparisonType?: '!=' | '!==' | '<' | '<=' | '==' | '===' | '>' | '>=';
  ignoreEmptyValue?: boolean;
  message?: string;
  reevaluate?: boolean;
  type?: 'required' | 'numeric' | 'range' | 'stringLength' | 'custom' | 'compare' | 'pattern' | 'email' | 'async';
}

export const defaultCompareRule: CompareRule = {
  type: 'compare'
};

export const createCompareRule = (options?: Partial<CompareRule>): CompareRule => {
  return { ...defaultCompareRule, ...options };
};
