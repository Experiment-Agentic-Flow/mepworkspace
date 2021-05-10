import { dxToolbarOptions } from "devextreme/ui/toolbar";


export interface MEPToolbarOptions extends dxToolbarOptions {
  showCreate?: boolean;
  showEdit?: boolean;
  showDelete?: boolean;
  createButtonText?: string;  
  toolbarItemClicked?: ((e: string) => any);
}

export const defaultToolbarOptions: MEPToolbarOptions = {
  showCreate: true,
  showEdit: true,
  showDelete:true,
  visible: false,
  height: 55  
};

/**
 * Create default scrolling options for the MEP Grid.
 * @praram options: Grid scroll Options. Overlapping options will override their defaults.
 **/
export const createToolbarOptions = (options?: Partial<MEPToolbarOptions>): MEPToolbarOptions => {
  return { ...defaultToolbarOptions, ...options };
};


