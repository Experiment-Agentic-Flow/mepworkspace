import { EventEmitter, signal } from '@angular/core';
import { ListItemOptions } from './list-item-options';
import { cloneDeep, merge } from 'lodash';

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

  /** Allow the user to import items from Accubid Classic */
  isImportAccubidClassicEnabled: boolean;

  /** Allow the user to import items from CSV files */
  isImportCsvFileEnabled: boolean;

  /** Options for list item functionality */
  listItemOptions: ListItemOptions;

  refresh: EventEmitter<void>;
}

// Create nested partial types for the overrides
// To make nested properties partial we have to omit the original property and replace with the partial
type PartialListItemOptions = Partial<ListItemOptions>;
type PartialContentListOptions = Partial<Omit<ContentListOptions, 'listItemOptions'>> & {
  listItemOptions?: PartialListItemOptions;
};

export const defaultContentListOptions: ContentListOptions = {
  scope: '',
  categories: [],
  isImportAccubidClassicEnabled: false,
  isImportCsvFileEnabled: false,
  refresh: new EventEmitter<void>(),
  listItemOptions: {
    isCreateItemEnabled: signal(true),
    isAddItemEnabled: signal(false),
    columnOptions: [],
    searchConfigs: [],
    isReorderingEnabled: signal(true),
    storageKey: '',
  },
};

export const createContentListOptions = (options: PartialContentListOptions): ContentListOptions => {
  const defaultOptions = cloneDeep(defaultContentListOptions);
  const contentListOptions = merge(defaultOptions, options);
  return contentListOptions;
};
