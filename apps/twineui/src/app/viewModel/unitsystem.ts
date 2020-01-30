import { UnitSystemDto } from '../dto/unitsystem';

export class UnitSystemVM {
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

  static fromDto(dto: UnitSystemDto): UnitSystemVM {
    const vm = new UnitSystemVM();
    vm.loadFromDto(dto);
    return vm;
  }
}
