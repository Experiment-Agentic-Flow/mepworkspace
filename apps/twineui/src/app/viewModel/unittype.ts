import { UnitTypeDto } from '../dto/unittype';

export class UnitTypeVM {
  id: string;
  typeName: string;
  fontIcon: string;

  loadFromDto(dto: UnitTypeDto) {
    this.id = dto.id;
    this.typeName = dto.typeName;
  }

  toDto(): UnitTypeDto {
    const dto = new UnitTypeDto(this.id, this.typeName);
    dto.id = this.id;
    dto.typeName = this.typeName;
    return dto;
  }

  static fromDto(dto: UnitTypeDto): UnitTypeVM {
    const vm = new UnitTypeVM();
    vm.loadFromDto(dto);
    return vm;
  }
}
