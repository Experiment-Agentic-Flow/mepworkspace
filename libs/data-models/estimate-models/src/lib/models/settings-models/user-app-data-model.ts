import { SettingsService, CreateSettingsService } from "./company-settings.model";

export class UserAppDataViewModel {
  id: string;
  value: UserDataModelValue;

  static fromDto(dto: SettingsService): UserAppDataViewModel {
    let vm = new UserAppDataViewModel();
    vm.loadFromDto(dto);
    return vm;
  }

  toDto(): SettingsService | CreateSettingsService {
    let dto: SettingsService | CreateSettingsService;

    if (this.id) {
      dto = new SettingsService(this);
    }
    else {
      dto = new CreateSettingsService(this);
    }

    return dto;
  }

  loadFromDto(dto: SettingsService) {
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

