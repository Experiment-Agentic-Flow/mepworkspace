import { SettingsServiceDto, CreateSettingsServiceDto } from '@hcworkspace/settings-service';

export class UserAppDataViewModel {
  id: string;
  value: UserDataModelValue;

  static fromDto(dto: SettingsServiceDto): UserAppDataViewModel {
    let vm = new UserAppDataViewModel();
    vm.loadFromDto(dto);
    return vm;
  }

  toDto(): SettingsServiceDto | CreateSettingsServiceDto {
    let dto: SettingsServiceDto | CreateSettingsServiceDto;
    
    if (this.id) {
      dto = new SettingsServiceDto(this);
    }
    else {
      dto = new CreateSettingsServiceDto(this);
    }

    return dto;
  }

  loadFromDto(dto: SettingsServiceDto) {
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

