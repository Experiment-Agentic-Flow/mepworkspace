import { dxToolbarOptions } from 'devextreme/ui/toolbar';
import { MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';

export interface MEPToolbarOptions extends Omit<dxToolbarOptions, 'items'> {
  toolbarItemClicked?: (e: string) => any;
  items: MEPToolbarItem[];
}

export const defaultToolbarOptions: MEPToolbarOptions = {
  visible: false,
  items: [],
};

export const createToolbarOptions = (options?: Partial<MEPToolbarOptions>): MEPToolbarOptions => {
  return { ...defaultToolbarOptions, ...options };
};
