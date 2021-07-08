import { dxToolbarOptions } from 'devextreme/ui/toolbar';
import { MEPToolbarItem } from '../../mep-toolbar/models/toolbar-item';

export interface MEPToolbarOptions extends Omit<dxToolbarOptions, 'items'> {
  toolbarItemClicked?: (e: string) => any;
  items: MEPToolbarItem[];
}

export const defaultToolbarOptions: MEPToolbarOptions = {
  toolbarItemClicked: () => {},
  visible: false,
  items: [],
};

export const createToolbarOptions = (options?: Partial<MEPToolbarOptions>): MEPToolbarOptions => {
  return { ...defaultToolbarOptions, ...options };
};
