import { PatternRule } from 'devextreme/ui/validation_engine';

export const defaultPatternRule: PatternRule = {
  type: 'pattern'
};

export const createPatternRule = (options?: Partial<PatternRule>): PatternRule => {
  return { ...defaultPatternRule, ...options };
};