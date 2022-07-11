import { UserData } from "@hcworkspace/ecui/application-settings";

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
  addItemsToEstimateBrowser: AddItemsToEstimateBrowser;
  settings: object;
  itemsOrAssembliesSelections?: CostLibraryItemsOrAssemblies[];
  repriceEstimateItemsSelections?: string[];
}

export interface AddItemsToEstimateBrowser {
  selectedCostLibraryId: string;
  selectedCostCenterId: string;
  selectedWbsHierarchyId: string;
}

export interface CostLibraryItemsOrAssemblies {
  selectedCostLibraryId: string;
  itemsSelected: boolean;
}
