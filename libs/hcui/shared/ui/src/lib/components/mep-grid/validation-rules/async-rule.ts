export interface AsyncRule {
  ignoreEmptyValue?: boolean;
  message?: string;
  reevaluate?: boolean;
  type?: 'required' | 'numeric' | 'range' | 'stringLength' | 'custom' | 'compare' | 'pattern' | 'email' | 'async';
  validationCallback?: (options: {
    value?: string | number;
    rule?: any;
    validator?: any;
    data?: any;
    column?: any;
    formItem?: any;
  }) => Promise<any> | JQueryPromise<any>;
}

export const defaultAsyncRule: AsyncRule = {
  type: 'async'
};

export const createAsyncRule = (options?: Partial<AsyncRule>): AsyncRule => {
  return { ...defaultAsyncRule, ...options };
};
