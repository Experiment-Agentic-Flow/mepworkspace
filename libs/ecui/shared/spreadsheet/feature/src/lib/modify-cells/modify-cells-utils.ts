import { ModifyCellsOperation } from './modify-cells-state';

export class ModifyCellsUtils {
  static getModifiedNumberValue(
    operation: ModifyCellsOperation,
    operationValue: number,
    oldValue: number
  ): number | undefined {
    let newValue: number;

    switch (operation) {
      case ModifyCellsOperation.Replace:
        newValue = operationValue;
        break;

      case ModifyCellsOperation.AddValue:
        newValue = oldValue + operationValue;
        break;

      case ModifyCellsOperation.MultiplyBy:
        newValue = oldValue * operationValue;
        break;

      case ModifyCellsOperation.AddPercentage:
        newValue = oldValue + (oldValue * operationValue) / 100;
        break;
    }

    return newValue;
  }

  static getModifiedStringValue(
    operation: ModifyCellsOperation,
    operationValue: string,
    oldValue: string
  ): string | undefined {
    let newValue: string;

    switch (operation) {
      case ModifyCellsOperation.Replace:
        newValue = operationValue;
        break;

      case ModifyCellsOperation.PrefixText:
        newValue = operationValue + oldValue;
        break;

      case ModifyCellsOperation.PostfixText:
        newValue = oldValue + operationValue;
        break;
    }

    return newValue;
  }
}
