import { Signal } from '@angular/core';
import { MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { Observable } from 'rxjs';

export interface ListItemOptions {
  /** Allow the user to search and add list items
   *
   * Property `searchConfigs` should be configured when enabled
   */
  isAddItemEnabled: Signal<boolean>;

  /** Allow the user to create new list items */
  isCreateItemEnabled: Signal<boolean>;

  /** Search configuration for when adding items to a list. */
  searchConfigs?: any[]; // Need to create model lib for unified search to expose configuration models

  /** Grid column options for the list items grid */
  columnOptions: MEPColumnOptions[];

  canComponentDeactivate?: () => boolean | Observable<boolean>;

  isReorderingEnabled: Signal<boolean>;

  /** Storage key for saving grid state */
  storageKey: string;
}
