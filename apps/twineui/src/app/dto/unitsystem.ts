export class UnitSystemDto {
  id: string;
  systemName: string;
  localizedSystemName: string;

  constructor(id: string, systemName: string) {
    this.id = id;
    this.systemName = systemName;
  }
}
