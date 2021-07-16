import { CustomRule } from 'devextreme/ui/validation_engine';

export const defaultCustomRule: CustomRule = {
  type: 'custom'
};

export const createCustomRule = (options?: Partial<CustomRule>): CustomRule => {
  return { ...defaultCustomRule, ...options };
};
