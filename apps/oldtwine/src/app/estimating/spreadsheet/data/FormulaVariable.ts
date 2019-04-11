import { EstimatingEntity } from './EstRec';
import { Estimate } from './Estimate';
import { EstimateItem } from './EstimateItem';
import { Formula } from './Formula';
import { FormulaVariableValue } from './FormulaVariableValue';
import { FormulaVariableChoice } from './FormulaVariableChoice';
import { ViewRecGroupType } from '../view/ViewUtils';
import { FieldUtils, FieldsLoader, FieldInfo } from './FieldInfo'
import { RepositoryById } from './RepositoryById'

export class FormulaVariableBase extends EstimatingEntity {
    formulaId: number;
    name: string;
    unit: string;
    defaultValue: number;
    minValue: number;
    maxValue: number;
    order: number;
}

export class FormulaVariable extends FormulaVariableBase {
    static typeId: string = "2829B67D-693C-417B-915B-AA37E3B6C96B";
    static nameof = (name: keyof FormulaVariable) => name; // safe way of referencing field names as strings - Intellisense and compiler will complain if name not valid
    static typeDisplayName = "FormulaVariable"; // TODO: nomenclature
    static serverRoute = "estimating/estimatevariables";

    public formula: Formula | undefined;
    public formulaVariableChoices: RepositoryById<FormulaVariableChoice>;

    constructor(estimateOrEstimateId: number | Estimate, id: number = 0) {
        super(estimateOrEstimateId, FormulaVariable.typeId, id);

        this.initialize();
    }

    private initialize() {
        this. formulaVariableChoices = new RepositoryById<FormulaVariableChoice>(fvc => this.addFormulaVariableChoice(this, fvc), undefined);
    }

    static promoteJSONRec(record: Object, estimate: Estimate | undefined): FormulaVariable {
        let formulaVariable = record as FormulaVariable;

        Object.setPrototypeOf(formulaVariable, FormulaVariable.prototype);

        if (estimate != undefined) {
            formulaVariable.estimate = estimate;
            formulaVariable.estimateId = estimate.id;
        }

        formulaVariable.typeId = FormulaVariable.typeId;
        formulaVariable.groupType = ViewRecGroupType.None;

        formulaVariable.initialize();

        return formulaVariable;
    }

    static defaultRecord(): FormulaVariable {
        let defaultRec = EstimatingEntity.defaultRecord() as FormulaVariable;

        Object.setPrototypeOf(defaultRec, FormulaVariable.prototype);

        defaultRec.id = 0;
        defaultRec.formulaId = 0;
        defaultRec.estimateId = 0;
        defaultRec.name = "";
        defaultRec.unit = "";
        defaultRec.defaultValue = 0;
        defaultRec.minValue = 0;
        defaultRec.maxValue = 0;
        defaultRec.order = 0;

        return defaultRec;
    }

    defaultObjectKeys(): string[] {
        return Object.keys(FormulaVariable.defaultRecord());
    }

    // return a CostItem that is safe for calling JSON.stringify, that has just
    // the basic properties with no object references, privates, getter/setters etc.
    jsonAble(): FormulaVariable {
        return EstimatingEntity.cloneFromDefaultKeys(this) as FormulaVariable;
    }

    get typeDisplayName(): string {
        return FormulaVariable.typeDisplayName;
    }

    get serverRoute(): string {
        return FormulaVariable.serverRoute;
    }

    public getDefaultDescriptionOrName(): { fieldName: string, value: string } | undefined {
        return undefined;
    }

    public idChanged(idOriginal: number, idNew: number) {
        if (idNew != idOriginal) {
            if (this.estimate) {
                let formula: Formula | undefined = this.formula;
                if (!formula && this.formulaId)
                    formula = this.formula = this.estimate.formulas.getById(this.formulaId);

                if (formula)
                    formula.formulaVariables.removeById(idOriginal);

                // TODO: worry about variableValues?

                this.id = idNew;

                if (formula)
                    formula.formulaVariables.add(this);
            }
        }
    }

    private addFormulaVariableChoice(formulaVariable: FormulaVariable, formulaVariableChoice: FormulaVariableChoice) {
        formulaVariableChoice.formulaVariable = formulaVariable;
        formulaVariableChoice.variableId = formulaVariable.id;
        formulaVariableChoice.estimate = formulaVariable.estimate;
        formulaVariableChoice.estimateId = formulaVariable.estimate ? formulaVariable.estimate.id : 0;
    }

    public setFieldValue(fieldName: string, value: any): any {
        let result = FieldUtils.setValueFromPropertyPath(this, fieldName, value);
        if (fieldName == FormulaVariable.nameof("formulaId")) {
            if (this.estimate != undefined)
                this.formula = this.estimate.formulas.getById(this.formulaId);
        }

        return result;
    }

    public uniqueCollisionOnFieldChange(fieldName: string, value: any): boolean {
        if (!this.estimate || !this.formula)
            return false;

        // NOTE: this is just the formula variables attached to this formula, not all th eo es in the whole estimate!
        let allFormulaVariables = this.formula.formulaVariables.getAll();

        if (fieldName != FormulaVariable.nameof("name"))
            return false;

        let name = value;

        if (name == "")
            return false;

        let collision = allFormulaVariables.any(formulaVariable => { return formulaVariable.id !== this.id && formulaVariable.name == name; });

        return collision;
    }

    // return a list of fields that this type of record has - this is mainly for view editing and also error message nomanclature
    getTypeFieldInfos(): FieldInfo[] {
        return FieldsLoader.getFormulaVariableFieldInfos(this.estimate);
    }

    // is the given field on this item in the incomplete state
    isFieldIncomplete(fieldName: string): boolean {
        if (fieldName === FormulaVariable.nameof("name")) {
            if (this.isIncomplete) {
                if (!this.name)
                    return true;
            }
        }

        return false;
    }

}
