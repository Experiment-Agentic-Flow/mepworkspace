export class UnitSystemDto {
  id: string;
  systemName: string;

  constructor(id: string, systemName: string) {
    this.id = id;
    this.systemName = systemName;
  }
}
