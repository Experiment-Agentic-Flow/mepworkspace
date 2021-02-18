import { RangeRule } from 'devextreme/ui/validation_engine';

export const defaultRangeRule: RangeRule = {
  type: 'range'
};

export const createRangeRule = (options?: Partial<RangeRule>): RangeRule => {
  return { ...defaultRangeRule, ...options };
};
