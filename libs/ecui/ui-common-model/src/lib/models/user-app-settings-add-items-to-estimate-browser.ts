import { UserAppSettingsSearch } from './user-app-settings-search';

export interface UserAppSettingsAddItemsToEstimateBrowser {
  selectedCostLibraryId: string;
  selectedCostCenterId: string;
  browseItemsByWbsHierarchyId: string;
  selectedItemsWbsItemId: string;
  browseAssembliesByWbsHierarchyId: string;
  selectedAssembliesWbsItemId: string;
  browsingForAssemblies: boolean;
  search: UserAppSettingsSearch;
}
