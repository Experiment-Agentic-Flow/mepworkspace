import { RangeRule } from 'devextreme/ui/validation_rules';

export const defaultRangeRule: RangeRule = {
  type: 'range',
};

export const createRangeRule = (options?: Partial<RangeRule>): RangeRule => {
  return { ...defaultRangeRule, ...options };
};
