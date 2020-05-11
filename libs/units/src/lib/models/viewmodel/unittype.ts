import { UnitTypeDto } from '../../../../../twine-persist/src/lib/units/models/dto/unittype';

export class UnitType {
  id: string;
  typeName: string;
  localizedTypeName: string;
  iconName: string;

  loadFromDto(dto: UnitTypeDto) {
    this.id = dto.id;
    this.typeName = dto.typeName;
    this.iconName = dto.iconName;
    this.localizedTypeName = dto.localizedTypeName;
  }

  toDto(): UnitTypeDto {
    const dto = new UnitTypeDto(this.id, this.typeName);
    dto.id = this.id;
    dto.typeName = this.typeName;
    dto.iconName = this.iconName;
    return dto;
  }

  static fromDto(dto: UnitTypeDto): UnitType {
    const vm = new UnitType();
    vm.loadFromDto(dto);
    return vm;
  }
}
