import { ListItemOptions } from './list-item-options';
import { MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import cloneDeep from 'lodash/cloneDeep';

/**
 * Options for configuration of the content list management feature
 */
export interface ContentListOptions {
  /** Feature level identifier. Used to:
   * - Tag lists as they are created
   * - Identify the ListItemResolver (must share the same scope value provided here)
   */
  scope: string;

  /** Categories associated with the managed lists */
  categories: string[];

  /** Options for list item functionality */
  listItemOptions: ListItemOptions;
}

// Create nested partial types for the overrides
// To make nested properties partial we have to omit the original property and replace with the partial
type PartialListItemOptions = Partial<ListItemOptions>;
type PartialContentListOptions = Partial<Omit<ContentListOptions, 'listItemOptions'>> & { listItemOptions?: PartialListItemOptions };


export const defaultContentListOptions: ContentListOptions = {
  scope: '',
  categories: [],
  listItemOptions: {
    isCreateItemEnabled: true,
    isAddItemToListEnabled: false,
    columnOptions: [],
    searchConfigs: [],
  },
};

export const createContentListOptions = (options: PartialContentListOptions): ContentListOptions => {
  options.listItemOptions.columnOptions
  const contentListOptions = cloneDeep(defaultContentListOptions);
  const defaultOptions = { ...contentListOptions, ...options };
  return defaultOptions;
};
