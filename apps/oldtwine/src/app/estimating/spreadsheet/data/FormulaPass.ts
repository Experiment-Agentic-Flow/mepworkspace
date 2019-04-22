import { EstimatingEntity } from './EstRec';
import { Estimate } from './Estimate';
import { EstimateItem } from './EstimateItem';
import { FormulaVariableValue } from './FormulaVariableValue';
import { ViewRecGroupType } from '../view/ViewUtils';
import { FieldUtils, FieldsLoader, FieldInfo } from './FieldInfo';
import { RepositoryById } from './RepositoryById';

export class FormulaPassBase extends EstimatingEntity {
    itemId: number;
    add: boolean;
    order: number;
}

export class FormulaPass extends FormulaPassBase {
    static typeId: string = "1D1B49B5-7F49-45F7-B7EF-E0FCCE90D6DD";
    static nameof = (name: keyof FormulaPass) => name; // safe way of referencing field names as strings - Intellisense and compiler will complain if name not valid
    static typeDisplayName = "FormulaPass"; // TODO: nomenclature
    static serverRoute = "estimating/estimateformulapasses";

    private _estimateItem: EstimateItem | undefined;
    public formulaVariableValues: RepositoryById<FormulaVariableValue>;

    constructor(estimateOrEstimateId: number | Estimate, id: number = 0) {
        super(estimateOrEstimateId, FormulaPass.typeId, id);
        this.id = id;

        this.initialize();
    }

    private initialize() {
        // easier if we can just test against 0
        if (this.itemId == null)
            this.itemId = 0;

        // TODO: decide if this is good enough
        this.order = this.id;

        this.formulaVariableValues = new RepositoryById<FormulaVariableValue>(fvv => this.addFormulaVariableValue(this, fvv), undefined);
    }

    static promoteJSONRec(record: Object, estimate: Estimate | undefined): FormulaPass {
        let formulaPass = record as FormulaPass;

        Object.setPrototypeOf(formulaPass, FormulaPass.prototype);

        if (estimate != undefined) {
            formulaPass.estimate = estimate;
            formulaPass.estimateId = estimate.id;
        }

        formulaPass.typeId = FormulaVariableValue.typeId;
        formulaPass.groupType = ViewRecGroupType.None;

        formulaPass.initialize();

        return formulaPass;
    }

    static defaultRecord(): FormulaPass {
        let defaultRec = EstimatingEntity.defaultRecord() as FormulaPass;

        Object.setPrototypeOf(defaultRec, FormulaPass.prototype);

        defaultRec.id = 0;
        defaultRec.estimateId = 0;
        defaultRec.itemId = 0;
        defaultRec.add = false;
        defaultRec.order = 0;

        return defaultRec;
    }

    defaultObjectKeys(): string[] {
        return Object.keys(FormulaPass.defaultRecord());
    }

    // return a CostItem that is safe for calling JSON.stringify, that has just
    // the basic properties with no object references, privates, getter/setters etc.
    jsonAble(): FormulaPass {
        return EstimatingEntity.cloneFromDefaultKeys(this) as FormulaPass;
    }

    get typeDisplayName(): string {
        return FormulaPass.typeDisplayName;
    }

    get serverRoute(): string {
        return FormulaPass.serverRoute;
    }

    public getDefaultDescriptionOrName(): { fieldName: string, value: string } | undefined {
        return undefined;
    }

    public idChanged(idOriginal: number, idNew: number) {
        const nameof = <T>(name: keyof T) => name;
        if (idNew != idOriginal) {
            if (this.estimate != undefined) {
                let estimate: Estimate = this.estimate;
                let estimateItem: EstimateItem | undefined = this.estimateItem;
                if (!estimateItem && this.itemId)
                    estimateItem = this.estimateItem = estimate.estimateItems.getById(this.itemId);

                if (estimateItem)
                    estimateItem.formulaPasses.removeById(idOriginal);

                this.id = idNew;

                if (estimateItem)
                    estimateItem.formulaPasses.add(this);

                // if the formula pass id changes and makes the pass no longer "incomplete, then we can 
                // see if that makes any pending formulaVariableValues no longer incomplete, and thus
                // ready to send to the server
                this.formulaVariableValues.forEach(formulaVariableValue => {
                    if (formulaVariableValue.passId == idOriginal) {
                        let wasIncomplete = formulaVariableValue.isIncomplete;
                        formulaVariableValue.passId = idNew;
                        if (wasIncomplete && !formulaVariableValue.isIncomplete) {
                            // trick to send pending formulaVariableValues
                            estimate.updateToDbEstimate.updateItem(formulaVariableValue, [], "", "");
                        }
                    }
                });
            }
        }
    }

    public setFieldValue(fieldName: string, value: any): any {
        const nameof = <T>(name: keyof T) => name;

        let result = FieldUtils.setValueFromPropertyPath(this, fieldName, value);
        if (fieldName == nameof<FormulaPass>("itemId")) {
            if (this.estimate != undefined)
                this.estimateItem = this.estimate.estimateItems.getById(this.itemId);
        }

        return result;
    }

    // return a list of fields that this type of record has - this is mainly for view editing and also error message nomanclature
    getTypeFieldInfos(): FieldInfo[] {
        return [];
    }

    private addFormulaVariableValue(formulaPass: FormulaPass, formulaVariableValue: FormulaVariableValue): void {
        formulaVariableValue.formulaPass = formulaPass;
        formulaVariableValue.passId = formulaVariableValue.formulaPass.id;
        if (formulaPass.estimate != undefined) {
            formulaVariableValue.estimate = formulaPass.estimate;
            formulaVariableValue.estimateId = formulaPass.estimate.id;
        }
    }

/*
    setEstimateItem(estimateItem: EstimateItem) {
        this.estimateItem = estimateItem;
        this.itemId = estimateItem.id;
    }
*/
    set estimateItem(value: EstimateItem | undefined) {
        this._estimateItem = value;
        this.itemId = value ? value.id : 0;
    }

    get estimateItem(): EstimateItem | undefined {
        return this._estimateItem;
    }
}
