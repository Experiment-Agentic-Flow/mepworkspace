import { FormulaEngineVariableChoice } from './formula-engine-variable-choice';

export class FormulaEngineVariable {
  name: string;
  unit: string;
  dataType: number;
  minValue: number;
  maxValue: number;
  choices: FormulaEngineVariableChoice[];

  constructor(
    name: string,
    unit: string,
    minValue: number,
    maxValue: number,
    dataType: number = 0,
    choices: { name: string; code: number }[] = []
  ) {
    this.name = name;
    this.unit = unit;
    this.minValue = minValue;
    this.maxValue = maxValue;
    this.dataType = dataType;
    this.choices = choices;
  }
}
