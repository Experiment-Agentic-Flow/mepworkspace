import { UnitsDto } from "../dto/unit";

export class UnitsTypeVM {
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