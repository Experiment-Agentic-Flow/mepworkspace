import { SettingsServiceDto } from '@hcworkspace/settings-service';

export class UserAppDataViewModel {
  id: string;
  value: UserDataModelValue;

  static fromDto(dto: SettingsServiceDto): UserAppDataViewModel {
    let vm = new UserAppDataViewModel();
    vm.loadFromDto(dto);
    return vm;
  }
  
  toDto(): SettingsServiceDto {
    let dto = new SettingsServiceDto();

    dto.id = this.id;
    dto.value = this.stringifyPayload();

    return dto
  }

  loadFromDto(dto: SettingsServiceDto) {
    this.id = dto.id;

    if (dto.value && dto.value.trim().length > 0) {
      this.parsePayload(dto.value);
    }
  }

  stringifyPayload(): string {
    let payload = {};

    Object.keys(this).forEach(key => {
      if (this.payloadDoesNotMatch.indexOf(key) === -1) {
        payload[key] = this[key];
      }
    });

    return JSON.stringify(payload);
  }

  parsePayload(payload: string) {

    let data = JSON.parse(payload);

    Object.keys(data).forEach(key => {
      this.value[key] = data[key];
    })
  }
  private readonly payloadDoesNotMatch: string[] = ["payloadDoesNotMatch"];

}
export interface UserDataModelValue {
  estimateTakeoffItemsPickWindow: EstimateTakeOffItemsPickWindow;
}

export interface EstimateTakeOffItemsPickWindow {
  selectedCostLibraryId: string;
  selectedCostCenterId: string;
  selectedWbsTypeId: string;
}

