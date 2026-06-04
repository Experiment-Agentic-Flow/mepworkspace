export class FormulaEngineVariableValue {
  name: string;
  dataType: number;
  unit: string;
  value: number;

  constructor(name: string, value: number, unit: string, dataType: number = 0) {
    this.name = name;
    this.unit = unit;
    this.value = value;
    this.dataType = dataType;
  }
}
