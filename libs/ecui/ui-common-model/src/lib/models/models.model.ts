import { UserSettingsData } from '@hcworkspace/shared/platform/user-settings-model';

export enum RowHeight {
  thin = "thin",
  medium = "medium",
  tall = "tall"
}

export class GridOptions {
  rowHeight: RowHeight = RowHeight.medium;
}

export interface UserAppSettingsSearch {
  recentTexts: string[];
  matchCase: boolean;
  matchWholeWord: boolean;
}

export interface UserDataModelValue {
  labEqRateTablePage: UserAppSettingsLabEqRateTablePage;
  addItemsToEstimateBrowser: UserAppSettingsAddItemsToEstimateBrowser;
  views: UserAppSettingsViews;
  itemsOrAssembliesSelections: UserAppSettingsCostLibraryItemsOrAssemblies[];

  gridSettings: UserAppSettingsGridSettings;
  labEqDbTables: UserAppSettingsLabEqDb;
  selectedNavMenu: string;
  application: UserAppSettingsApplication;
  reprice: UserAppSettingsReprice;
  chooseWbsItem: UserAppChooseWbsItem;
}

export interface UserAppSettingsReprice {
  selectedEstimateItemFieldNames: string[];
}

export interface UserAppChooseWbsItem {
  search: UserAppSettingsSearch;
}

export interface UserAppSettingsViews {
  pinnedViews: { id: string, type: string, name: string }[];
  defaultViewId: string;
  userViews: { id: string, type: string, name: string }[];  
}

// these are application-level setting we want to remember (not associated with a particular component)
export interface UserAppSettingsApplication {
   dontAskClipboardFireFox: boolean;
}

export interface UserAppSettingsLabEqRateTablePage {
  sidePanelOpen: boolean;
  sidePanelItemName: string;
}

export interface UserAppSettingsAddItemsToEstimateBrowser {
  selectedCostLibraryId: string;
  selectedCostCenterId: string;
  browseItemsByWbsHierarchyId: string;
  selectedItemsWbsItemId: string;
  browseAssembliesByWbsHierarchyId: string;
  selectedAssembliesWbsItemId: string;
  browsingForAssemblies: boolean,
  search: UserAppSettingsSearch;
}

export interface UserAppSettingsCostLibraryItemsOrAssemblies {
  selectedCostLibraryId: string;
  selectedItemsWbsItemId: string;  
  browseItemsByWbsHierarchyId: string;  
  selectedAssembliesWbsItemId: string;  
  browseAssembliesByWbsHierarchyId: string;  
  itemsSelected: boolean;
  search: UserAppSettingsSearch;
}

export interface UserAppSettingsGridSettings {
  gridOptions: GridOptions;
}

export interface UserAppSettingsLabEqDb {
  page: {
    closedTables: { [tableType: string] : boolean; };  
    tableHeights: { [tableType: string] : string; };
  }  
}

export interface UserAppSettingsAssemblies {
  page: {
    closedTables: { [tableType: string] : boolean; };  
    tableHeights: { [tableType: string] : string; };
  }  
}

export class UserAppDataViewModel {
  id: string;
  value: any;

  toDto(): UserSettingsData {
    const dto = {} as UserSettingsData;
    dto.id = this.id;
    dto.value = this.value;
    return dto;
  }

  loadFromDto(dto: UserSettingsData) {
    this.id = dto.id;
    this.value = dto;
  }
}

export enum FilterChangeTypes {
  ItemChecked,
  ItemUnchecked,
  ClearAll,
  SelectAll,
  ConditionChanged,
  ConditionInputChanged,
  AndOr
}

export class FilterChangeEvent {
  constructor(public fieldName: string, public changeType: FilterChangeTypes) {}
  data: any;
}