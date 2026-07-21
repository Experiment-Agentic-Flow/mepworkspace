import { EmailRule } from 'devextreme/ui/validation_rules';

export const defaultEmailRule: EmailRule = {
  type: 'email',
};

export const createEmailRule = (options?: Partial<EmailRule>): EmailRule => {
  return { ...defaultEmailRule, ...options };
};
