import { ModifyCellsOperation } from './modify-cells-state';

export class ModifyCellsConfirmResult {
  constructor(
    public operation: ModifyCellsOperation,
    public operationValue: number | string,
    public skipEmptyCells: boolean) {
  }
}
