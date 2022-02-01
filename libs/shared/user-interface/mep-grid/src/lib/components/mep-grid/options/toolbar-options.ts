import { dxToolbarOptions } from 'devextreme/ui/toolbar';
import { MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import * as _ from 'lodash';

export interface MEPToolbarOptions extends Omit<dxToolbarOptions, 'items'> {
  toolbarItemClicked?: (e: string) => any;
  items: MEPToolbarItem[];
  showColumnPicker: boolean;
  showColumnGrouping: boolean;
}

export const defaultToolbarOptions: MEPToolbarOptions = {
  visible: false,
  items: [],
  showColumnPicker: false,
  showColumnGrouping: false,
};

export const createToolbarOptions = (options?: Partial<MEPToolbarOptions>): MEPToolbarOptions => {
  const newDefaultToolbarOptions = _.cloneDeep(defaultToolbarOptions);
  return { ...newDefaultToolbarOptions, ...options };
};
