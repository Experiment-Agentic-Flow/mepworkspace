import { defaultMEPGridOptions } from './grid-options';
import * as _ from 'lodash';

export interface dxKeyboardNavigationOptions {
  editOnKeyPress?: boolean;
  enabled?: boolean;
  enterKeyAction?: 'startEdit' | 'moveFocus';
  enterKeyDirection?: 'none' | 'column' | 'row';
}

export const defaultKeyboardNavigationOptions: dxKeyboardNavigationOptions = {};

/**
 * Create default keyboard navigation options for the MEP Grid.
 * @param options: Grid keyboard navigation Options. Overlapping options will override their defaults.
 **/
export const createKeyboardNavigationOptions = (
  options?: Partial<dxKeyboardNavigationOptions>
): dxKeyboardNavigationOptions => {
  const newDefaultKeyboardNavigationOptions = _.cloneDeep(defaultKeyboardNavigationOptions);
  return { ...newDefaultKeyboardNavigationOptions, ...options };
};
