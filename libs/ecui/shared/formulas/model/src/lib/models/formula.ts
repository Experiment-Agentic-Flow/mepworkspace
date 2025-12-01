import { TwineException } from "@hcworkspace/ecui/utils-common";
import { Variable } from "./variable";

export class FormulaDto {
    static constraints = {
        name: {minLength: 1 , maxLength: 300},
    };

    id: string;
    name: string;
    variables: Variable[];
    unit: string;
    formulaDefinition: string;
    formulaMetaData: FormulaMetaDataDto;
    isDeleted: boolean;    
}

export class FormulaMetaDataDto {
    isProcedure: boolean;
    hasDefinitionError: boolean;
    variablesUsed: string[];
    formulasUsed: string[];
    errors: string[];
}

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
            // transitional code: we are storing metadata in dtos as a string in the db until we rebuild them
            // move from string and back
            if (typeof initOpt === "string") {
                FormulaMetaData.parseFormulaMetaData(initOpt, this);
            } else {
                Object.assign(this, initOpt);
                this.variablesUsed = [...initOpt.variablesUsed ?? []];
                this.formulasUsed = [...initOpt.formulasUsed ?? []];
                this.errors = [...initOpt.errors ?? []];
            }
        }
    }

    static getIconInfo(formulaDefinition: string, formulaMetaData: FormulaMetaData): { iconName: string, iconColor: string } {
        const hasFormula = (formulaDefinition != undefined && formulaDefinition?.trim() != "");
        const obj: { iconName: string, iconColor: string } = { iconName: '', iconColor: '' };

        if (hasFormula) {
            let hasDefinitionError = false;

            if (formulaMetaData) {
                if (typeof formulaMetaData === "string") {
                    let formulaMetaDataConvert = new FormulaMetaData();
                    FormulaMetaData.parseFormulaMetaData(formulaMetaData, formulaMetaDataConvert);
                    formulaMetaData = formulaMetaDataConvert;
                }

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

    static parseFormulaMetaData(text: string, result: FormulaMetaData | FormulaMetaDataDto) {
        try {
            const obj = JSON.parse(text) as FormulaMetaData;
            if (obj.variablesUsed !== undefined && Array.isArray(obj.variablesUsed))
                result.variablesUsed = obj.variablesUsed;
            if (obj.formulasUsed !== undefined && Array.isArray(obj.formulasUsed))
                result.formulasUsed = obj.formulasUsed;
            if (obj.errors !== undefined && Array.isArray(obj.errors))
                result.errors = obj.errors;
            if (obj.hasDefinitionError !== undefined)
                result.hasDefinitionError = obj.hasDefinitionError;
            if (obj.isProcedure !== undefined) {
                result.isProcedure = obj.isProcedure === true;
            }
        } catch (ex) {
            TwineException.logException(ex);
        }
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

        if (typeof formulaMetaDataDto === 'string') {
            FormulaMetaData.parseFormulaMetaData(formulaMetaDataDto, formulaMetaData);
        } else {
            formulaMetaData.isProcedure = formulaMetaDataDto.isProcedure ?? false;
            formulaMetaData.hasDefinitionError = formulaMetaDataDto.hasDefinitionError ?? false;
            formulaMetaData.variablesUsed = [...formulaMetaDataDto.variablesUsed ?? []];
            formulaMetaData.formulasUsed = [...formulaMetaDataDto.formulasUsed ?? []];
            formulaMetaData.errors = [...formulaMetaDataDto.errors ?? []];
        }
        
        return formulaMetaData;
    }

    // Temp code waiting for Formula metadata to be stored in fiormulas and assemblies
    static generateMetaData(formula: FormulaDto, parentFormula: FormulaDto, supportFormulaNames: string[]): void  {
        const formulaMetaData = new FormulaMetaData();
        if (!formula)
          return;

        let definition = formula.formulaDefinition ?? "";
        const variableInLengthOrder = [...formula.variables];

        variableInLengthOrder.sort((v1, v2) => v2.name.length - v1.name.length);

        formulaMetaData.variablesUsed = [];
        variableInLengthOrder.forEach(v => {
            if (definition.indexOf(v.name) >= 0) {
                formulaMetaData.variablesUsed.push(v.name);
                while (definition.indexOf(v.name) >= 0)
                    definition = definition.replaceAll(v.name, "[[@@v@@]]");
            }
        });

        formulaMetaData.formulasUsed = [];
        if (supportFormulaNames) {
            supportFormulaNames.forEach(name => {
                if (definition.match(name + "\\s*\\(")) {
                    formulaMetaData.formulasUsed.push(name);
                    while (definition.match(name + "\\s*\\("))
                        definition = definition.replaceAll(name, "[[@f@]]");
                }
            });
        }

        if (parentFormula && parentFormula.formulaMetaData) {
            const formulaMetaDataParent = FormulaMetaData.fromDto(parentFormula.formulaMetaData);

            if ( ! formulaMetaDataParent.variablesUsed)
                formulaMetaDataParent.variablesUsed = [];

            formulaMetaData.variablesUsed.forEach(name => {
                if (formulaMetaDataParent.variablesUsed.indexOf(name) < 0)
                    formulaMetaDataParent.variablesUsed.push(name);
            });

            parentFormula.formulaMetaData = FormulaMetaData.toDto(formulaMetaDataParent);
        }

        formulaMetaData.isProcedure = (definition.indexOf(";") >= 0 || definition.indexOf("return") >= 0);

        formula.formulaMetaData = FormulaMetaData.toDto(formulaMetaData);
    }

    isSame(formulaMetaDataCompareTo: FormulaMetaData): boolean {
        if (!formulaMetaDataCompareTo)
            formulaMetaDataCompareTo = new FormulaMetaData();

        if (formulaMetaDataCompareTo.isProcedure !== this.isProcedure)
            return false;

        if (formulaMetaDataCompareTo.variablesUsed.sort().join("\t") !== this.variablesUsed.sort().join("\t"))
            return false;

        if (formulaMetaDataCompareTo.formulasUsed.sort().join("\t") !== this.formulasUsed.sort().join("\t"))
            return false;

        if (formulaMetaDataCompareTo.errors.sort().join("\t") !== this.errors.sort().join("\t"))
            return false;

        return true;
    }

}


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
        this.id = "";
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
        return Formula.autoformulaIdPrefix+(unit ?? "");
    }

    static decomposeAutoFormulaId(id: string): string {
        return id.replace(Formula.autoformulaIdPrefix, "");
    }

    static fromDto(dto: FormulaDto): Formula {
        const formula = new Formula();
        Object.assign(formula, dto);

        if (formula.unit == undefined)
            formula.unit = "";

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
