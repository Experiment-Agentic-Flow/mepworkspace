import { AddListItemOptions } from './add-list-item-options';
import { MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';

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

  /** Whether to hide the add list item button */
  isAddListItemButtonHidden?: boolean;

  /** Options for the column definitions of the grid */
  columnOptions: MEPColumnOptions[];
}
