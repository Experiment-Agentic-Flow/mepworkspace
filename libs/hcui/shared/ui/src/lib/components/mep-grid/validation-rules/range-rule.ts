export interface RangeRule {
  ignoreEmptyValue?: boolean;
  max?: Date | number;
  message?: string;
  min?: Date | number;
  reevaluate?: boolean;
  type?: 'required' | 'numeric' | 'range' | 'stringLength' | 'custom' | 'compare' | 'pattern' | 'email' | 'async';
}

export const defaultRangeRule: RangeRule = {
  type: 'range'
};

export const createRangeRule = (options?: Partial<RangeRule>): RangeRule => {
  return { ...defaultRangeRule, ...options };
};
