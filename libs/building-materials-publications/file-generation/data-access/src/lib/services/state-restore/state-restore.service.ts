import { Injectable } from '@angular/core';
import { mergeWith, isObject } from 'lodash';

@Injectable({
  providedIn: 'root',
})
export class StateRestoreService {
  restoreState<T>(currentState: Partial<T>, initialState: T): T {
    return mergeWith({}, initialState, currentState, (initialValue, currentValue) => {
      if (currentValue === undefined || currentValue === null) {
        return initialValue;
      }
      if (isObject(initialValue) && isObject(currentValue)) {
        return undefined;
      }
      return currentValue;
    });
  }
}
