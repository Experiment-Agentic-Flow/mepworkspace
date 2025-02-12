import { signal, Signal } from '@angular/core';
import { cloneDeep } from 'lodash';

export interface MEPReorderOptions {
  isVisible: Signal<boolean>;
  isDisabled: Signal<boolean>;
  disabledText?: Signal<string>;
}
export const defaultReorderOptions = {
  isVisible: signal(false),
  isDisabled: signal(false),
};

export const createMEPReorderOptions = (options?: Partial<MEPReorderOptions>): MEPReorderOptions => {
  const newDefaultReorderOptions = cloneDeep(defaultReorderOptions);
  return { ...newDefaultReorderOptions, ...options };
};
