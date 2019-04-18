import { EstimatingEntity } from './EstRec';
import { Estimate } from './Estimate';
import { FormulaVariable } from './FormulaVariable';
import { ViewRecGroupType } from '../view/ViewUtils';
import { FieldsLoader, FieldInfo } from './FieldInfo'
import { RepositoryById } from './RepositoryById'

export class FormulaBase extends EstimatingEntity {
    name: string;
    unit: string;
    definition: string;
}

export class Formula extends FormulaBase {
    static typeId: string = "4C978053-2465-42AC-B1D2-9540CDFF753B";
    static nameof = (name: keyof Formula) => name; // safe way of referencing field names as strings - Intellisense and compiler will complain if name not valid
    static typeDisplayName = "Formula"; // TODO: nomenclature
    static serverRoute = "estimating/estimateformulas";

    estimate: Estimate;

    public formulaVariables: RepositoryById<FormulaVariable>;

    constructor(estimateOrEstimateId: number | Estimate, id: number = 0) {
        super(estimateOrEstimateId, Formula.typeId, id);
        this.id = id;

        this.initialize();
    }

    private initialize() {
        this.formulaVariables = new RepositoryById<FormulaVariable>(fv => this.addFormulaVariable(this, fv), undefined);
    }

    static promoteJSONRec(record: Object, estimate: Estimate | undefined): Formula {
        let formula = record as Formula;

        Object.setPrototypeOf(formula, Formula.prototype);

        if (estimate != undefined) {
            formula.estimate = estimate;
            formula.estimateId = estimate.id;
        }

        formula.formulaVariables = new RepositoryById<FormulaVariable>(fv => formula.addFormulaVariable(formula, fv), undefined);

        formula.typeId = Formula.typeId;
        formula.groupType = ViewRecGroupType.None;

        formula.initialize();

        return formula;
    }

    static defaultRecord(): Formula {
        let defaultRec = EstimatingEntity.defaultRecord() as Formula;

        Object.setPrototypeOf(defaultRec, Formula.prototype);

        defaultRec.id = 0;
        defaultRec.estimateId = 0;
        defaultRec.name = "";
        defaultRec.unit = "";
        defaultRec.definition = "";

        return defaultRec;
    }

    defaultObjectKeys(): string[] {
        return Object.keys(Formula.defaultRecord());
    }

    // return a CostItem that is safe for calling JSON.stringify, that has just
    // the basic properties with no object references, privates, getter/setters etc.
    jsonAble(): Formula {
        return EstimatingEntity.cloneFromDefaultKeys(this) as Formula;
    }

    get typeDisplayName(): string {
        return Formula.typeDisplayName;
    }

    get serverRoute(): string {
        return Formula.serverRoute;
    }

    public getDefaultDescriptionOrName(): { fieldName: string, value: string } | undefined {
        return undefined;
    }

    public idChanged(idOriginal: number, idNew: number) {
        if (idNew != idOriginal) {
            if (this.estimate) {
                this.estimate.formulas.removeById(idOriginal);
                this.id = idNew;
                this.estimate.formulas.add(this);
            }
        }
    }

    public uniqueCollisionOnFieldChange(fieldName: string, value: any): boolean {
        if (!this.estimate)
            return false;

        let allFormulas = this.estimate.formulas.getAll();

        if (fieldName != Formula.nameof("name"))
            return false;

        let name = value;

        if (name == "")
            return false;

        let collision = allFormulas.any(formula => { return formula.id !== this.id && formula.name == name; });

        return collision;
    }

 
    // return a list of fields that this type of record has - this is mainly for view editing and also error message nomanclature
    getTypeFieldInfos(): FieldInfo[] {
        return FieldsLoader.getFormulaFieldInfos(this.estimate);
    }

    // is the given field on this item in the incomplete state
    isFieldIncomplete(fieldName: string): boolean {
        if (fieldName === Formula.nameof("name")) {
            if (this.isIncomplete) {
                if (!this.name)
                    return true;
            }
        }

        return false;
    }

    private addFormulaVariable(formula: Formula, formulaVariable: FormulaVariable) {
        formulaVariable.formula = formula;
        formulaVariable.formulaId = formulaVariable.formula.id;
        formulaVariable.estimate = formula.estimate;
        formulaVariable.estimateId = formulaVariable.estimate.id;
    }
    
}
