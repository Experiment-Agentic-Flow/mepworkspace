import { FormulaResult, VariableValue } from '@hcworkspace/ecui/shared/formulas/model';

export class TakeoffCalculatorResult {
  passNumber: number;
  passRemark: string;
  formulaId: string;
  values: VariableValue[];
  formulaResults: FormulaResult[]; // an array in case this is an assembly

  constructor() {
    this.values = [];
    this.formulaResults = [];
  }
}
