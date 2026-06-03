import { Variable } from "./variable";
import { FormulaDto } from "./formula-dto";
import { FormulaMetaData } from "./formula-meta-data";

export class Formula {
  static autoformulaIdPrefix = "~autoformula:";

  id: string;
  name: string;
  variables: Variable[];
  unit: string;
  formulaDefinition: string;
  formulaMetaData: FormulaMetaData;
  isDeleted: boolean;

  constructor() {
    this.id = null;
    this.name = "";
    this.variables = [];
    this.unit = "";
    this.formulaDefinition = "";
    this.formulaMetaData = new FormulaMetaData();
    this.isDeleted = false;
  }

  static isAutoFormula(formula: Formula): boolean {
    return formula && Formula.isAutoFormulaId(formula.id);
  }

  static isAutoFormulaId(id: string): boolean {
    return id && id.startsWith(Formula.autoformulaIdPrefix);
  }

  static composeAutoFormulaId(unit: string): string {
    return Formula.autoformulaIdPrefix + (unit ?? "");
  }

  static decomposeAutoFormulaId(id: string): string {
    return id.replace(Formula.autoformulaIdPrefix, "");
  }

  static fromDto(dto: FormulaDto): Formula {
    const formula = new Formula();
    Object.assign(formula, dto);

    if (formula.unit == undefined) {
      formula.unit = "";
    }

    if (!dto.formulaMetaData) {
      FormulaMetaData.generateMetaData(dto, undefined, []);
    }

    formula.formulaMetaData = FormulaMetaData.fromDto(dto.formulaMetaData);

    return formula;
  }

  static toDto(formula: Formula): FormulaDto {
    const dto = new FormulaDto();

    dto.id = formula.id;
    dto.name = formula.name;
    dto.unit = formula.unit ?? "";
    dto.variables = formula.variables;
    dto.formulaDefinition = formula.formulaDefinition;
    dto.isDeleted = formula.isDeleted;
    dto.formulaMetaData = FormulaMetaData.toDto(formula.formulaMetaData);

    return dto;
  }
}
