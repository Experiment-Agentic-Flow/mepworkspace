import { UserSettingsData } from '@hcworkspace/shared/platform/user-settings-model';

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
