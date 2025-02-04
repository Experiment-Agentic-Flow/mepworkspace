import { GridOptions } from "@hcworkspace/ecui/ui-common";
import { UserSettingsData } from "@hcworkspace/shared/platform/user-settings-model";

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

export interface UserAppSettingsSearch {
  recentTexts: string[];
  matchCase: boolean;
  matchWholeWord: boolean;
}

export interface UserDataModelValue {
  labEqRateTablePage: UserAppSettingsLabEqRateTablePage;
  addItemsToEstimateBrowser: UserAppSettingsAddItemsToEstimateBrowser;
  settings: UserAppSettingsView;
  itemsOrAssembliesSelections: UserAppSettingsCostLibraryItemsOrAssemblies[];
  repriceEstimateItemsSelections: string[];
  gridSettings: UserAppSettingsGridSettings;
  labEqDbTables: UserAppSettingsLabEqDb;
  selectedNavMenu: string;
  //applicationState: UserAppSettingsApplicationState; // these are application-level setting we want to remember (not associated witha particular component)
}

interface UserAppSettingsView {
  Views: object;
  dontAskClipboardFF: boolean;
}

// export interface UserAppSettingsApplicationState {
//   dontAskClipboardFireFox: boolean;
// }

export interface UserAppSettingsLabEqRateTablePage {
  sidePanelOpen: boolean;
  sidePanelItemName: string;
}

export interface UserAppSettingsAddItemsToEstimateBrowser {
  selectedCostLibraryId: string;
  selectedCostCenterId: string;
  selectedWbsHierarchyId: string;
  browsingForAssemblies: boolean,
  search: UserAppSettingsSearch;
}

export interface UserAppSettingsCostLibraryItemsOrAssemblies {
  selectedCostLibraryId: string;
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