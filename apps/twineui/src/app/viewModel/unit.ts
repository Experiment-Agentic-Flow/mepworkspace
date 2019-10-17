import { UnitDto } from "../dto/unit-dto";
import { stringify } from "querystring";

export class UnitVM {
  id: string;
  unit: string;
  aliases: string;
  name: string;
  type: number;
  systemOrder: string;
  isDeleted: boolean;

  isLocked?: boolean;
  pendingDelete?: boolean = false;

  get isNewUnit(): boolean {
    return this.id == undefined;
}

 loadFromDto(dto: UnitDto) {
   this.id =dto.id;
   this.unit = dto.unit;
   this.name = dto.name;
   this.aliases = dto.aliases;
   this.systemOrder = dto.unitSystemId;
   this.type = dto.unitTypeId;
 }

 toDto(): UnitDto {
   const dto = new UnitDto(this.id, name);
   dto.id =this.id;
   dto.unit= this.unit;
   dto.name = this.name;
   dto.aliases = this.aliases;
   dto.unitTypeId = this.type;
   dto.unitSystemId = this.systemOrder;
   return dto;
 }

 static fromDto(dto: UnitDto): UnitVM {
  const vm = new UnitVM();
  vm.loadFromDto(dto);
  return vm;
}
}
