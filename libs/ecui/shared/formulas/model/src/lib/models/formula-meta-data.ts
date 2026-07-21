import { FormulaMetaDataDto } from './formula-meta-data-dto';
import { FormulaDto } from './formula-dto';

export class FormulaMetaData {
  isProcedure: boolean;
  hasDefinitionError: boolean;
  variablesUsed: string[];
  formulasUsed: string[];
  errors: string[];

  constructor(initOpt?: FormulaMetaData) {
    this.isProcedure = false;
    this.hasDefinitionError = false;
    this.variablesUsed = [];
    this.formulasUsed = [];
    this.errors = [];

    if (initOpt) {
      Object.assign(this, initOpt);
      this.variablesUsed = initOpt.variablesUsed ? [...initOpt.variablesUsed] : [];
      this.formulasUsed = initOpt.formulasUsed ? [...initOpt.formulasUsed] : [];
      this.errors = initOpt.errors ? [...initOpt.errors] : [];
    }
  }

  static getIconInfo(
    formulaDefinition: string,
    formulaMetaData: FormulaMetaData
  ): { iconName: string; iconColor: string } {
    const hasFormula = formulaDefinition != undefined && formulaDefinition?.trim() != '';
    const obj: { iconName: string; iconColor: string } = { iconName: '', iconColor: '' };

    if (hasFormula) {
      let hasDefinitionError = false;

      if (formulaMetaData) {
        hasDefinitionError = formulaMetaData.hasDefinitionError;

        if (hasDefinitionError) {
          obj.iconName = 'error';
          obj.iconColor = '#CE3C44';
          return obj;
        } else {
          obj.iconColor = '';
          obj.iconName = 'check';
          return obj;
        }
      }
    }

    return obj;
  }

  static toDto(formulaMetaData: FormulaMetaData | FormulaMetaDataDto): FormulaMetaDataDto {
    if (!formulaMetaData) {
      formulaMetaData = new FormulaMetaData();
    }

    const formulaMetaDataDto = new FormulaMetaDataDto();

    formulaMetaDataDto.isProcedure = formulaMetaData.isProcedure;
    formulaMetaDataDto.hasDefinitionError = formulaMetaData.hasDefinitionError;
    formulaMetaDataDto.variablesUsed = [...formulaMetaData.variablesUsed];
    formulaMetaDataDto.formulasUsed = [...formulaMetaData.formulasUsed];
    formulaMetaDataDto.errors = [...formulaMetaData.errors];

    return formulaMetaDataDto;
  }

  static fromDto(formulaMetaDataDto: FormulaMetaDataDto): FormulaMetaData {
    if (!formulaMetaDataDto) {
      formulaMetaDataDto = new FormulaMetaDataDto();
    }

    const formulaMetaData = new FormulaMetaData();

    formulaMetaData.isProcedure = formulaMetaDataDto.isProcedure ?? false;
    formulaMetaData.hasDefinitionError = formulaMetaDataDto.hasDefinitionError ?? false;
    formulaMetaData.variablesUsed = formulaMetaDataDto.variablesUsed ? [...formulaMetaDataDto.variablesUsed] : [];
    formulaMetaData.formulasUsed = formulaMetaDataDto.formulasUsed ? [...formulaMetaDataDto.formulasUsed] : [];
    formulaMetaData.errors = formulaMetaDataDto.errors ? [...formulaMetaDataDto.errors] : [];

    return formulaMetaData;
  }

  // Temp code waiting for Formula metadata to be stored in fiormulas and assemblies
  static generateMetaData(formula: FormulaDto, parentFormula: FormulaDto, supportFormulaNames: string[]): void {
    const formulaMetaData = new FormulaMetaData();
    let definition = formula.formulaDefinition ?? '';
    const variableInLengthOrder = [...formula.variables];

    variableInLengthOrder.sort((v1, v2) => v2.name.length - v1.name.length);

    formulaMetaData.variablesUsed = [];
    variableInLengthOrder.forEach((v) => {
      if (definition.indexOf(v.name) >= 0) {
        formulaMetaData.variablesUsed.push(v.name);
        while (definition.indexOf(v.name) >= 0) {
          definition = definition.replaceAll(v.name, '[[@@v@@]]');
        }
      }
    });

    formulaMetaData.formulasUsed = [];
    if (supportFormulaNames) {
      supportFormulaNames.forEach((name) => {
        if (definition.match(name + '\\s*\\(')) {
          formulaMetaData.formulasUsed.push(name);
          while (definition.match(name + '\\s*\\(')) {
            definition = definition.replaceAll(name, '[[@f@]]');
          }
        }
      });
    }

    if (parentFormula && parentFormula.formulaMetaData) {
      const formulaMetaDataParent = FormulaMetaData.fromDto(parentFormula.formulaMetaData);

      if (!formulaMetaDataParent.variablesUsed) {
        formulaMetaDataParent.variablesUsed = [];
      }

      formulaMetaData.variablesUsed.forEach((name) => {
        if (formulaMetaDataParent.variablesUsed.indexOf(name) < 0) {
          formulaMetaDataParent.variablesUsed.push(name);
        }
      });

      parentFormula.formulaMetaData = FormulaMetaData.toDto(formulaMetaDataParent);
    }

    formulaMetaData.isProcedure = definition.indexOf(';') >= 0 || definition.indexOf('return') >= 0;

    formula.formulaMetaData = FormulaMetaData.toDto(formulaMetaData);
  }

  isSame(formulaMetaDataCompareTo: FormulaMetaData): boolean {
    if (!formulaMetaDataCompareTo) {
      formulaMetaDataCompareTo = new FormulaMetaData();
    }

    if (formulaMetaDataCompareTo.isProcedure !== this.isProcedure) {
      return false;
    }

    if (formulaMetaDataCompareTo.variablesUsed.sort().join('\t') !== this.variablesUsed.sort().join('\t')) {
      return false;
    }

    if (formulaMetaDataCompareTo.formulasUsed.sort().join('\t') !== this.formulasUsed.sort().join('\t')) {
      return false;
    }

    if (formulaMetaDataCompareTo.errors.sort().join('\t') !== this.errors.sort().join('\t')) {
      return false;
    }

    return true;
  }
}
