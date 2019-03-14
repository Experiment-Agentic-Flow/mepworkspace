import { EstimatingEntity } from './EstRec';
import { Estimate } from './Estimate';
import { EstimateItem } from './EstimateItem';
import { FormulaVariable } from './FormulaVariable';
import { FormulaPass } from './FormulaPass';
import { ViewRecGroupType } from '../view/ViewUtils';
import { FieldUtils, FieldsLoader, FieldInfo } from './FieldInfo'

export class FormulaVariableValueBase extends EstimatingEntity {
    variableId: number;
    passId: number;
    choiceId: number;
    value: number;
}

export class FormulaVariableValue extends FormulaVariableValueBase {
    static typeId: string = "5A142C6B-EFDC-4DFE-9F39-F375D506C829";
    static typeDisplayName = "FormulaVariableValue"; // nomenclature
    static serverRoute = "estimating/estimatevariablevalues";

    private _formulaVariable: FormulaVariable | undefined;
    private _formulaPass: FormulaPass | undefined;

    constructor(estimateOrEstimateId: number | Estimate, id: number = 0) {
        super(estimateOrEstimateId, FormulaVariableValue.typeId, id);
        this.initialize();
    }

    private initialize() {

        // easier if we can just test against 0
        if (this.passId == null)
            this.passId = 0;

        if (this.choiceId == null)
            this.choiceId = 0;

        if (this.variableId == null)
            this.variableId = 0;
    }

    static promoteJSONRec(record: Object, estimate: Estimate | undefined): FormulaVariableValue {
        let formulaVariableValue = record as FormulaVariableValue;

        Object.setPrototypeOf(formulaVariableValue, FormulaVariableValue.prototype);

        if (estimate != undefined) {
            formulaVariableValue.estimate = estimate;
            formulaVariableValue.estimateId = estimate.id;
        }

        formulaVariableValue.typeId = FormulaVariableValue.typeId;
        formulaVariableValue.groupType = ViewRecGroupType.None;

        formulaVariableValue.initialize();

        return formulaVariableValue;
    }

    static defaultRecord(): FormulaVariableValue {
        let defaultRec = EstimatingEntity.defaultRecord() as FormulaVariableValue;

        Object.setPrototypeOf(defaultRec, FormulaVariableValue.prototype);

        defaultRec.id = 0;
        defaultRec.estimateId = 0;
        defaultRec.variableId = 0;
        defaultRec.passId = 0;
        defaultRec.choiceId = 0;
        defaultRec.value = 0;

        return defaultRec;
    }

    defaultObjectKeys(): string[] {
        return Object.keys(FormulaVariableValue.defaultRecord());
    }

    // return a CostItem that is safe for calling JSON.stringify, that has just
    // the basic properties with no object references, privates, getter/setters etc.
    jsonAble(): FormulaVariableValue {
        return EstimatingEntity.cloneFromDefaultKeys(this) as FormulaVariableValue;
    }

    get typeDisplayName(): string {
        return FormulaVariable.typeDisplayName;
    }

    get serverRoute(): string {
        return FormulaVariableValue.serverRoute;
    }

    public getDefaultDescriptionOrName(): { fieldName: string, value: string } | undefined {
        return undefined;
    }

    public get isIncomplete(): boolean {
        const noPass = this.passId <= 0; // pass is still pending

        return noPass;
    }


    public idChanged(idOriginal: number, idNew: number) {
        if (idNew != idOriginal) {
            if (this.estimate) {
                let formulaVariable: FormulaVariable | undefined = this.formulaVariable;
                if (!formulaVariable && this.variableId)
                    formulaVariable = this.formulaVariable = this.estimate.formulaVariables.getById(this.variableId);

                let formulaPass: FormulaPass | undefined = this.formulaPass;
                if (!formulaPass && this.passId)
                    formulaPass = this.formulaPass = this.estimate.formulaPasses.getById(this.passId);

                //if (formulaVariable)
                //    formulaVariable.formulaVariableValues.removeById(idOriginal);

                if (formulaPass)
                    formulaPass.formulaVariableValues.removeById(idOriginal);

                this.id = idNew;

                //if (formulaVariable)
                //    formulaVariable.formulaVariableValues.add(this);

                if (formulaPass)
                    formulaPass.formulaVariableValues.add(this);
            }
        }
    }

    public setFieldValue(fieldName: string, value: any): any {
        const nameof = <T>(name: keyof T) => name;

        let result = FieldUtils.setValueFromPropertyPath(this, fieldName, value);
        // TODO: remove this hack
		if (fieldName == nameof<FormulaVariableValue>("variableId")) {
            if (this.estimate)
                this.formulaVariable = this.estimate.formulaVariables.getById(this.variableId);
        }

		if (this.formulaPass != undefined && 
			this.formulaPass.estimateItem != undefined &&
			this.formulaPass.estimateItem.passTable != undefined) {
			this.formulaPass.estimateItem.passTable.formulaVariableValueUpdated(this);
		}

        return result;
    }

    // return a list of fields that this type of record has - this is mainly for view editing and also error message nomanclature
    getTypeFieldInfos(): FieldInfo[] {
        return [];
    }
/*
    setFormulaPass(formulaPass: FormulaPass) {
        this.formulaPass = formulaPass;
        this.passId = formulaPass.id;
    }

    setFormulaVariable(formulaVariable: FormulaVariable) {
        this.formulaVariable = formulaVariable;
        this.variableId = formulaVariable.id;
    }
*/

    set formulaPass(value: FormulaPass | undefined) {
        this._formulaPass = value;
        this.passId = value ? value.id : 0;
    }

    get formulaPass(): FormulaPass | undefined {
        return this._formulaPass;
    }

    set formulaVariable(value: FormulaVariable | undefined) {
        this._formulaVariable = value;
        this.variableId = value ? value.id : 0;
    }

    get formulaVariable(): FormulaVariable | undefined {
        return this._formulaVariable;
    }

}
