import { UnitSystemDto } from '../../../../../twine-persist/src/lib/units/models/dto/unitsystem';

export class UnitSystem {
  id: string;
  systemName: string;
  localizedSystemName: string;

  loadFromDto(dto: UnitSystemDto) {
    this.id = dto.id;
    this.systemName = dto.systemName;
    this.localizedSystemName = dto.localizedSystemName;
  }

  toDto(): UnitSystemDto {
    const dto = new UnitSystemDto(this.id, this.systemName);
    dto.id = this.id;
    dto.systemName = this.systemName;
    return dto;
  }

  static fromDto(dto: UnitSystemDto): UnitSystem {
    const vm = new UnitSystem();
    vm.loadFromDto(dto);
    return vm;
  }
}
