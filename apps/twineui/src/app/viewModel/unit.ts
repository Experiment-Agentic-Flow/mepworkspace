import { UnitDto } from "../dto/unit-dto";

export class UnitVM {
  id: string;
  unit: string;
  aliases: string;
  name: string;
  type: number;
  systemOrder: number;
  isDeleted: boolean;

  isLocked?: boolean;
  pendingDelete?: boolean = false;

  get isNewUnit(): boolean {
    return this.id == undefined;
}
}
