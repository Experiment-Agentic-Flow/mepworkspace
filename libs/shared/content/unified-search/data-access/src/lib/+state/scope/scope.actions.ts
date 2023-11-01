import { Action } from '@ngrx/store';

export interface ScopeAction extends Action {
  scopeKey: string;
}

export const createActionWithScope = (scopeKey: string, action: Action) => {
  const actionWithScope = { ...action, scopeKey } as ScopeAction;
  return actionWithScope;
};

export const isScopeAction = (action: Action): action is ScopeAction => {
  return !!(<ScopeAction>action)?.scopeKey;
};
