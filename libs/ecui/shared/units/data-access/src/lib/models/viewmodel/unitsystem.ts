import { UnitSystemDto } from '../dto/unit-system-dto';
import { UnitSystemIndex } from '../dto/unit-system-index';
import { UnitSystemName } from '../dto/unit-system-name';

export class UnitSystem {
  id: string;

  systemName: string;
  systemIndex: number;
  localizedSystemName: string;

  static fromDto(dto: UnitSystemDto): UnitSystem {
    const vm = new UnitSystem();
    vm.loadFromDto(dto);
    return vm;
  }

  loadFromDto(dto: UnitSystemDto) {
    this.id = dto.id;
    this.systemName = dto.systemName;
    this.systemIndex = dto.systemIndex;
    this.localizedSystemName = dto.localizedSystemName;
  }

  toDto(): UnitSystemDto {
    const dto = new UnitSystemDto(this.id, this.systemName);
    dto.localizedSystemName = this.localizedSystemName;
    return dto;
  }
}
