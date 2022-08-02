import { UnitSystemDto, UnitSystemIndex, UnitSystemName } from '../dto/unitsystem';

export class UnitSystem {
  id: string;
  
  // get systemName(): string {
  //   let name = UnitSystemName.None;
  //   if (this.systemIndex == UnitSystemIndex.Metric)
  //     name = UnitSystemName.Metric;
  //   else if (this.systemIndex == UnitSystemIndex.USCustomary)
  //     name = UnitSystemName.USCustomary;
    
  //   return name;
  // }
  // set systemName(value: string) {
  //   this.systemIndex = UnitSystemIndex.None;
  //   if (value == UnitSystemName.Metric)
  //     this.systemIndex = UnitSystemIndex.Metric;
  //   else if (value == UnitSystemName.USCustomary)
  //     this.systemIndex = UnitSystemIndex.USCustomary;
  // }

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
