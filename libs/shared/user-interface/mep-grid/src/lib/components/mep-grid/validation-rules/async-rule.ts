import { AsyncRule } from 'devextreme/ui/validation_rules';

export const defaultAsyncRule: AsyncRule = {
  type: 'async',
};

export const createAsyncRule = (options?: Partial<AsyncRule>): AsyncRule => {
  return { ...defaultAsyncRule, ...options };
};
