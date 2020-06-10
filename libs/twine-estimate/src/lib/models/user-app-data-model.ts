import { UserData } from '@hcworkspace/data-models/estimate-models';

export class UserAppDataViewModel {
  id: string;
  value: UserDataModelValue;

  toDto(): UserData {
    let dto = new UserData();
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
  estimateTakeoffItemsPickWindow: EstimateTakeOffItemsPickWindow;
  settings: object;
}

export interface EstimateTakeOffItemsPickWindow {
  selectedCostLibraryId: string;
  selectedCostCenterId: string;
  selectedWbsTypeId: string;
}
