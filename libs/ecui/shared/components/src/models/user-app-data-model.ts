import { UserData } from "@hcworkspace/ecui/application-settings";
import { GridOptions } from "@hcworkspace/ecui/ui-common";

export class UserAppDataViewModel {
  id: string;
  value: UserDataModelValue;

  toDto(): UserData {
    const dto = new UserData();
    dto.id = this.id;
    dto.value = this.value;
    return dto;
  }

  loadFromDto(dto: UserData) {
    this.id = dto.id;
    this.value = dto.value;
  }
}

export interface UserDataModelValue {
  addItemsToEstimateBrowser: UserAppSettingsAddItemsToEstimateBrowser;
  settings: UserAppSettingsView;
  itemsOrAssembliesSelections: UserAppSettingsCostLibraryItemsOrAssemblies[];
  repriceEstimateItemsSelections: string[];
  gridSettings: UserAppSettingsGridSettings;
  //applicationState: UserAppSettingsApplicationState; // these are application-level setting we want to remember (not associated witha particular component)
}

interface UserAppSettingsView {
  Views: object;
  dontAskClipboardFF: boolean;
}

// export interface UserAppSettingsApplicationState {
//   dontAskClipboardFireFox: boolean;
// }

export interface UserAppSettingsAddItemsToEstimateBrowser {
  selectedCostLibraryId: string;
  selectedCostCenterId: string;
  selectedWbsHierarchyId: string;
}

export interface UserAppSettingsCostLibraryItemsOrAssemblies {
  selectedCostLibraryId: string;
  itemsSelected: boolean;
}

export interface UserAppSettingsGridSettings {
  gridOptions: GridOptions;
}
