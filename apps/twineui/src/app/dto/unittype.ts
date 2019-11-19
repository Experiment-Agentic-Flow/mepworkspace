export class UnitTypeDto {
  id: string;
  typeName: string;
  iconName: string;

  constructor(id: string, typeName: string) {
    this.id = id;
    this.typeName = typeName;
  }
}
