import { EstimatingEntity } from './EstRec';
import { Estimate } from './Estimate';
import { EstimateItem } from './EstimateItem';
import { FormulaVariable } from './FormulaVariable';
import { FormulaPass } from './FormulaPass';
import { ViewRecGroupType } from '../view/ViewUtils';
import { FieldUtils, FieldsLoader, FieldInfo } from './FieldInfo'

export class FormulaVariableChoiceBase extends EstimatingEntity {
    variableId: number;
    code: number;
    name: string;
    order: number;
}

export class FormulaVariableChoice extends FormulaVariableChoiceBase {
    static typeId: string = "8FF3D053-B7C8-4F0B-9C84-A0740A41A3B0";
    static typeDisplayName = "FormulaVariableChoice"; // nomenclature
    static serverRoute = "estimating/estimatevariableChoices";

    private _formulaVariable: FormulaVariable | undefined;

    constructor(estimateOrEstimateId: number | Estimate, id: number = 0) {
        super(estimateOrEstimateId, FormulaVariableChoice.typeId, id);
        this.initialize();
    }

    private initialize() {
        // easier if we can just test against 0
        if (this.variableId == null)
            this.variableId = 0;
    }

    static promoteJSONRec(record: Object, estimate: Estimate | undefined): FormulaVariableChoice {
        let formulaVariableChoice = record as FormulaVariableChoice;

        Object.setPrototypeOf(formulaVariableChoice, FormulaVariableChoice.prototype);

        if (estimate != undefined) {
            formulaVariableChoice.estimate = estimate;
            formulaVariableChoice.estimateId = estimate.id;
        }

        formulaVariableChoice.typeId = FormulaVariableChoice.typeId;
        formulaVariableChoice.groupType = ViewRecGroupType.None;

        formulaVariableChoice.initialize();

        return formulaVariableChoice;
    }

    static defaultRecord(): FormulaVariableChoice {
        let defaultRec = EstimatingEntity.defaultRecord() as FormulaVariableChoice;

        Object.setPrototypeOf(defaultRec, FormulaVariableChoice.prototype);

        defaultRec.id = 0;
        defaultRec.estimateId = 0;
        defaultRec.variableId = 0;
        defaultRec.code = 0;
        defaultRec.name = "";
        defaultRec.order = 0;

        return defaultRec;
    }

    defaultObjectKeys(): string[] {
        return Object.keys(FormulaVariableChoice.defaultRecord());
    }

    jsonAble(): FormulaVariableChoice {
        return EstimatingEntity.cloneFromDefaultKeys(this) as FormulaVariableChoice;
    }

    get typeDisplayName(): string {
        return FormulaVariable.typeDisplayName;
    }

    get serverRoute(): string {
        return FormulaVariableChoice.serverRoute;
    }

    public getDefaultDescriptionOrName(): { fieldName: string, value: string } | undefined {
        return undefined;
    }

    public get isIncomplete(): boolean {
        const incomplete = this.variableId <= 0; // variable is still pending

        return incomplete;
    }


    public idChanged(idOriginal: number, idNew: number) {
        if (idNew != idOriginal) {
            if (this.estimate) {
                let formulaVariable: FormulaVariable | undefined = this.formulaVariable;
                if (!formulaVariable && this.variableId)
                    formulaVariable = this.formulaVariable = this.estimate.formulaVariables.getById(this.variableId);

                if (formulaVariable)
                    formulaVariable.formulaVariableChoices.removeById(idOriginal);

                this.id = idNew;

                if (formulaVariable)
                   formulaVariable.formulaVariableChoices.add(this);
            }
        }
    }

    public setFieldValue(fieldName: string, value: any): any {
        const nameof = <T>(name: keyof T) => name;

        let result = FieldUtils.setValueFromPropertyPath(this, fieldName, value);
        // TODO: remove this hack
        if (fieldName == nameof<FormulaVariableChoice>("variableId")) {
            if (this.estimate)
                this.formulaVariable = this.estimate.formulaVariables.getById(this.variableId);
        }

        return result;
    }

    // return a list of fields that this type of record has - this is mainly for view editing and also error message nomanclature
    getTypeFieldInfos(): FieldInfo[] {
        return FieldsLoader.getFormulaVariableChoiceFieldInfos(this.estimate);
    }

    set formulaVariable(value: FormulaVariable | undefined) {
        this._formulaVariable = value;
        this.variableId = value ? value.id : 0;
    }

    get formulaVariable(): FormulaVariable | undefined {
        return this._formulaVariable;
    }
}
