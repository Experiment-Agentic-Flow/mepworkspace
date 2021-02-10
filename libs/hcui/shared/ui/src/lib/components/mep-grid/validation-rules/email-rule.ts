export interface EmailRule {
  ignoreEmptyValue?: boolean;
  message?: string;
  type?: 'required' | 'numeric' | 'range' | 'stringLength' | 'custom' | 'compare' | 'pattern' | 'email' | 'async';
}

export const defaultEmailRule: EmailRule = {
  type: 'email'
};

export const createEmailRule = (options?: Partial<EmailRule>): EmailRule => {
  return { ...defaultEmailRule, ...options };
};
