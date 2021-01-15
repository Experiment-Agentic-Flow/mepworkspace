export interface RequiredRule {
  message?: string;
  trim?: boolean;
  type?: 'required' | 'numeric' | 'range' | 'stringLength' | 'custom' | 'compare' | 'pattern' | 'email' | 'async';
}

export const defaultRequiredRule: RequiredRule = {
  type: 'required'
};

export const createRequiredRule = (options?: Partial<RequiredRule>): RequiredRule => {
  return { ...defaultRequiredRule, ...options };
};
