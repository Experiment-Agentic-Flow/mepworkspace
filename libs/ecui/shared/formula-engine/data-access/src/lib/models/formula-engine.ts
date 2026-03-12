export class EvaluatableFormula {
    formula: FormulaEngineFormula;
    items: FormulaEngineItem;
    supportFormulas: FormulaEngineFormula[];
    variables: FormulaEngineVariable[];
    values: FormulaEngineVariableValue[];
    mode: FormulaEngineEvaluationMode;
}

export class EvaluatableFormulas {
    formulas: FormulaEngineFormula[];
    items: FormulaEngineItem[];
    supportFormulas: FormulaEngineFormula[];
    variables: FormulaEngineVariable[];
    values: FormulaEngineVariableValue[];
    mode: FormulaEngineEvaluationMode;
}

export class EvaluatedFormulaResult {
    id: string;
    isProcedure: boolean;
    errors: FormulaEngineErrorReturn[];
    itemPropertiesUpdated: { [key: string]: (boolean | number | string | Date | object); }; // may need subproperties;
    variablesReferenced: string[];
    resultVariableValue: FormulaEngineVariableValue;
    itemPropertiesReferenced: string[];
    supportFormulasReferenced: string[];
    unitsReferenced: string[];
    userErrorMessages: string[];
    userWarningMessages: string[];
    
    constructor(id?: string) {
        this.id = id ?? "";
        this.isProcedure = false;
        this.errors = [];
        this.itemPropertiesUpdated = {};
        this.variablesReferenced = [];
        this.itemPropertiesReferenced = [];
        this.supportFormulasReferenced = [];
        this.unitsReferenced = [];
        this.userErrorMessages = [];
        this.userWarningMessages = [];
            //this.resultVariableValue = {};
    }
}

export class CompiledFormulaResult {
    id: string;
    isProcedure: boolean;
    errors: FormulaEngineErrorReturn[];
    itemPropertiesReferenced: string[];
    variablesReferenced: string[];
    supportFormulasReferenced: string[];
    unitsReferenced: string[];
    itemPropertiesUpdated: { [key: string]: (boolean | number | string | Date | object); }; // may need subproperties;
  
    constructor() {
        this.id = null;
        this.isProcedure = false;
        this.errors = [];
        this.itemPropertiesReferenced = [];
        this.variablesReferenced = [];
        this.supportFormulasReferenced = [];
        this.unitsReferenced = [];
        this.itemPropertiesUpdated = {};
    }
}

export class FormulaEngineFormula {
    id: string;
    name: string;
    unit: string;
    dataType: number;
    definition: string;
    formulaLanguage: number;
    variables: FormulaEngineVariable[];    

    constructor(id: string, name: string, unit: string, definition: string, variables: FormulaEngineVariable[], dataType: number = 0, formulaLanguage: number = 0) {
        this.id = id;
        this.name = name;
        this.unit = unit;
        this.definition = definition;
        this.variables = variables;                
        this.formulaLanguage = formulaLanguage;
        this.dataType = dataType;
    }
}

export class FormulaEngineVariable {
    name: string;
    unit: string;
    dataType: number;
    minValue: number;
    maxValue: number;       
    choices: FormulaEngineVariableChoice[];

    constructor(name: string, unit: string, minValue: number, maxValue: number, dataType: number = 0, choices: {name: string, code: number}[] = []) {
        this.name = name;
        this.unit = unit;
        this.minValue = minValue;
        this.maxValue = maxValue;
        this.dataType = dataType;
        this.choices = choices;        
    }
}    

export class FormulaEngineVariableChoice {
    code: number;
    name: string;
}    
    
export enum FormulaEngineEvaluationMode {
    Normal = 0,
    SyntaxCheck = 1,
    RemoteCall = 2,
    StaticVariableUsage = 4,
    DynamicVariableUsage = 8,
}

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

export class FormulaEngineErrorReturn {
    code: string;
    message: string;
    lineNumber: number;
    columnNumber: number;
    context: string;
    producer: string;
}  

export class FormulaEngineItem {
    formulaName: string;
    properties: { [key: string]: (boolean | number | string | Date | object); }; // may need subproperties
}  