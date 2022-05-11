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
  estimateTakeoffItemsPickWindow: EstimateTakeoffItemsPickWindow;
  settings: object;
  itemsOrAssembliesSelections?: CostLibraryItemsOrAssemblies[];
  repriceEstimateItemsSelections?: RepriceEstimateItemSelection[];
}

export interface EstimateTakeoffItemsPickWindow {
  selectedCostLibraryId: string;
  selectedCostCenterId: string;
  selectedWbsTypeId: string;
}

export interface CostLibraryItemsOrAssemblies {
  selectedCostLibraryId: string;
  itemsSelected: boolean;
}

export interface RepriceEstimateItemSelection {
  estimateID: string;
  selectedFields: string[];
}

