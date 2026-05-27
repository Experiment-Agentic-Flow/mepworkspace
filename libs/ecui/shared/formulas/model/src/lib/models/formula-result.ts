export class FormulaResult {
  id: string;
  name: string;
  value: number;
  unit: string;

  constructor(id = "", name = "", value = 0, unit = "") {
    this.id = id ?? "";
    this.name = name ?? "";
    this.value = value ?? 0;
    this.unit = unit ?? "";
  }
}
