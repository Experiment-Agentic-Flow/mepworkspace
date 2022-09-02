import { UnitTypeDto } from "@hcworkspace/ecui/shared/units/data-access";

export class UnitType {
  id: string;
  typeName: string;
  localizedTypeName: string;
  iconName: string;

  dimensionLength: number;
  dimensionTime: number;
  dimensionWeight: number;
  dimensionMoney: number;  

  static fromDto(dto: UnitTypeDto): UnitType {
    const vm = new UnitType();
    vm.loadFromDto(dto);
    return vm;
  }

  loadFromDto(dto: UnitTypeDto) {
    this.id = dto.id;
    this.typeName = dto.typeName;
    this.iconName = dto.iconName;
    this.localizedTypeName = dto.localizedTypeName;
    this.dimensionLength = dto.dimensionLength;
    this.dimensionTime = dto.dimensionTime;
    this.dimensionWeight = dto.dimensionWeight;
    this.dimensionMoney = dto.dimensionMoney;
  }

  toDto(): UnitTypeDto {
    const dto = new UnitTypeDto(this.id, this.typeName);
    dto.id = this.id;
    dto.typeName = this.typeName;
    dto.iconName = this.iconName;
    return dto;
  }
}
