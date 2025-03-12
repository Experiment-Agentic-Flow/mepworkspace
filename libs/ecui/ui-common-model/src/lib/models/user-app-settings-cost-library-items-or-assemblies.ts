import { UserAppSettingsSearch } from './user-app-settings-search';

export interface UserAppSettingsCostLibraryItemsOrAssemblies {
  selectedCostLibraryId: string;
  selectedItemsWbsItemId: string;  
  browseItemsByWbsHierarchyId: string;  
  selectedAssembliesWbsItemId: string;  
  browseAssembliesByWbsHierarchyId: string;  
  itemsSelected: boolean;
  search: UserAppSettingsSearch;
}