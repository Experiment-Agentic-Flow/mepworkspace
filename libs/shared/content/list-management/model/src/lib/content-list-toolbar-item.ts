export interface ContentListToolbarItem {
  itemClicked?: (e: any) => void;
  text: string;
  id: string;
  useDefaultBehaviour?: boolean; // Optional property to indicate if default behavior should be used
  itemType?: ContentListToolbarItemType; // Optional property to specify the type of the item
}

export enum ContentListToolbarItemType {
  add = 'add',
}