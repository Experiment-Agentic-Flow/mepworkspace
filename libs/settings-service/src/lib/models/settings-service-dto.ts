export class CreateSettingsServiceDto {
  constructor(init?: CreateSettingsServiceDto) {
    if (init) {
      Object.assign(this, init);
    }
  }
  value: any;
}

export class SettingsServiceDto extends CreateSettingsServiceDto {
  constructor(init?: SettingsServiceDto) {
    super();
    if (init) {
      Object.assign(this, init);
    }
  }
  id: string;
}