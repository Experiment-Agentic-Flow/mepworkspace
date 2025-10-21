import { Properties } from 'devextreme/ui/toolbar';
import { MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { cloneDeep, merge } from 'lodash';
import { createMEPReorderOptions, MEPReorderOptions } from './reorder-options';

export interface MEPToolbarOptions extends Omit<Properties, 'items'> {
  toolbarItemClicked?: (e: string) => any;
  items: MEPToolbarItem[];
  showColumnPicker: boolean;
  showColumnGrouping: boolean;
  columnPickerLocation?: 'before' | 'after';
  reorderItems?: MEPReorderOptions;
}

export const defaultToolbarOptions: MEPToolbarOptions = {
  visible: false,
  items: [],
  showColumnPicker: false,
  showColumnGrouping: false,
  columnPickerLocation: 'before',
  reorderItems: createMEPReorderOptions(),
};

export const createToolbarOptions = (options?: Partial<MEPToolbarOptions>): MEPToolbarOptions => {
  const newDefaultToolbarOptions = cloneDeep(defaultToolbarOptions);
  const toolbarOptions = merge(newDefaultToolbarOptions, options);
  return toolbarOptions;
};

