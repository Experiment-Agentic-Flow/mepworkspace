export interface CustomRule {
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
  }) => boolean;
}

export const defaultCustomRule: CustomRule = {
  type: 'custom'
};

export const createCustomRule = (options?: Partial<CustomRule>): CustomRule => {
  return { ...defaultCustomRule, ...options };
};
