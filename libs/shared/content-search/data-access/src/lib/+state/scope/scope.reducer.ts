import { Action, ActionReducer } from '@ngrx/store';
import { isScopeAction } from './scope.actions';

export const scopeReducer = <T>(scopeKey, featureReducer: ActionReducer<T>): ((scopeSate: T, action: Action) => T) => {
  const scopeReducer = (scopeState: T, action: Action) => {
    if(!scopeState || !isScopeAction(action) || action.scopeKey === scopeKey) {
      return featureReducer(scopeState, action)
    }
    else {
      return scopeState;
    }
  };
  return scopeReducer;
};
