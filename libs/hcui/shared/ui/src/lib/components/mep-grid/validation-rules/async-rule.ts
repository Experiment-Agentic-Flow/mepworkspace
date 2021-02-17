import { AsyncRule } from 'devextreme/ui/validation_engine';

export const defaultAsyncRule: AsyncRule = {
  type: 'async'
};

export const createAsyncRule = (options?: Partial<AsyncRule>): AsyncRule => {
  return { ...defaultAsyncRule, ...options };
};


