import { Properties } from 'devextreme/ui/toolbar';
import { MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import cloneDeep from 'lodash-es/cloneDeep';

export interface MEPToolbarOptions extends Omit<Properties , 'items'> {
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
  const newDefaultToolbarOptions = cloneDeep(defaultToolbarOptions);
  return { ...newDefaultToolbarOptions, ...options };
};
