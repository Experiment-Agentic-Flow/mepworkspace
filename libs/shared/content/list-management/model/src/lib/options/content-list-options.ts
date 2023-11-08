import { AddListItemOptions } from './add-list-item-options';

/**
 * Options for configuration of the content list management feature
 */
export interface ContentListOptions {
  /** Feature level identifier. It will be used to identify the consuming features ListItemResolver which must share the same scope */
  scope: string;

  /** Categories associated with the managed lists */
  categories: string[];

  /** Options for the add item to list component */
  addListItemOptions: AddListItemOptions;
}
