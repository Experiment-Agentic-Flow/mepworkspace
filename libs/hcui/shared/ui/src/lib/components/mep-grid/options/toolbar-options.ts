import { dxToolbarItem, dxToolbarOptions } from "devextreme/ui/toolbar";
import { Observable } from "rxjs";


export interface MEPToolbarOptions extends dxToolbarOptions {
  toolbarItemClicked?: ((e: string) => any);
  items: MEPToolbarItem[]
}
export interface MEPToolbarItem extends dxToolbarItem {
  itemClicked?: ((e: any) => any);
  disableItem?: Observable<boolean>
}

export const defaultToolbarOptions: MEPToolbarOptions = {
  visible: false,
  items: [],
  height: 55
};

export const defaultToolbarItem: MEPToolbarItem = {
};

/**
 * Create default scrolling options for the MEP Grid.
 * @praram options: Grid scroll Options. Overlapping options will override their defaults.
 **/
export const createToolbarOptions = (options?: Partial<MEPToolbarOptions>): MEPToolbarOptions => {
  return { ...defaultToolbarOptions, ...options };
};

export const createToolbarItem = (item?: Partial<MEPToolbarItem>): MEPToolbarItem => {
  return { ...defaultToolbarItem, ...item };
};


