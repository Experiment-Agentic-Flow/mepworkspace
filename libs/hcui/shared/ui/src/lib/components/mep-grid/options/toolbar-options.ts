import { dxToolbarItem, dxToolbarOptions } from "devextreme/ui/toolbar";
import { Observable } from "rxjs";


export interface MEPToolbarOptions extends dxToolbarOptions {
  toolbarItemClicked?: ((e: string) => any);
  items: MEPToolbarItem[],
  toolbarHeight: string
}
export interface MEPToolbarItem extends dxToolbarItem {
  itemClicked?: ((e: any) => any);
  disableItem$?: Observable<boolean>
  tooltipText?: string;
}

export const defaultToolbarOptions: MEPToolbarOptions = {
  visible: false,
  items: [],
  toolbarHeight: '55'
};


/**
 * Create default scrolling options for the MEP Grid.
 * @praram options: Grid scroll Options. Overlapping options will override their defaults.
 **/
export const createToolbarOptions = (options?: Partial<MEPToolbarOptions>): MEPToolbarOptions => {
  return { ...defaultToolbarOptions, ...options };
};



