import { EstimatingEntity, EstType } from './EstRec'
import { Estimate } from './Estimate'
import { EstimateItem } from './EstimateItem'
import { UnitOfMeasure } from './UnitOfMeasure'
import { FieldUtils, FieldInfo, FieldsLoader } from './FieldInfo'
import { ViewRecGroupType, FieldValueRec, ViewRecParent } from '../view/ViewUtils'

export class UnitAbbreviationBase extends EstimatingEntity {
    abbreviation: string;
    unitOfMeasureId: number;
}

export class UnitAbbreviation extends UnitAbbreviationBase implements FieldValueRec {
    static typeId: string = "6CA8084A-1925-42B9-B1C0-6A396D769B85";
    static nameof = (name: keyof UnitAbbreviation) => name; // safe way of referencing field names as strings - Intellisense and compiler will complain if name not valid
    static typeDisplayName = "Unit Abbreviation";  // TODO: nomenclature
    static serverRouteEstimateUnitAbbreviations = "estimating/estimateunitabbreviations";
    static serverRouteTwineUnitAbbreviations = "estimating/twineunitabbreviations";

    public unitOfMeasure: UnitOfMeasure;

    constructor(estimateOrEstimateId: number | Estimate, id: number, abbreviation: string) {
        super(estimateOrEstimateId, UnitAbbreviation.typeId, id);

        this.abbreviation = abbreviation;

        this.initialize();
    }

    private initialize() {

        if (this.order == 0)
            this.order = this.id;
    }

    static promoteJSONRec(record: Object, estimate: Estimate | undefined): UnitAbbreviation {
        let unitAbbreviation = record as UnitAbbreviation;

        Object.setPrototypeOf(unitAbbreviation, UnitAbbreviation.prototype);

        if (estimate != undefined) {
            unitAbbreviation.estimate = estimate;
            unitAbbreviation.estimateId = estimate.id;
        }

        unitAbbreviation.typeId = UnitAbbreviation.typeId;
        unitAbbreviation.groupType = ViewRecGroupType.None;

        unitAbbreviation.initialize();

        return unitAbbreviation;
    }

    static defaultRecord(): UnitAbbreviation {
        let defaultRec = EstimatingEntity.defaultRecord() as UnitAbbreviation;

        Object.setPrototypeOf(defaultRec, UnitAbbreviation.prototype);

        defaultRec.id = 0;
        defaultRec.estimateId = 0;
        defaultRec.unitOfMeasureId = 0;

        defaultRec.order = 0;

        defaultRec.abbreviation = "";

        return defaultRec;
    }

    public defaultObjectKeys(): string[] {
        return Object.keys(UnitAbbreviation.defaultRecord());
    }

    // return a UnitOfMeasure that is safe for calling JSON.stringify, that has just
    // the basic properties with no object references, privates, getter/setters etc.
    public jsonAble(): UnitOfMeasure {
        return EstimatingEntity.cloneFromDefaultKeys(this) as UnitOfMeasure;
    }

    /*
        static createBlankItem(estimate: Estimate, parentOpt?: EstimatingEntity): EstimatingEntity {
            const unitOfMeasure = new UnitOfMeasure(estimate, estimate.getNextNewRecordId(), "(new wbs type)", "", 0);  // TODO: nomenclature
            estimate.setWbsType(unitOfMeasure);
            return unitOfMeasure;
        }
    */

    // Does this record satisfy the rules that would allow it to be created in the DB?  If not,
    // then this record will go in a "pending" list and will get created when it is no longer incomplete
    public get isIncomplete(): boolean {
        const noCode = this.abbreviation === undefined || this.abbreviation === null || this.abbreviation === "";
        return noCode;
    }

    get typeDisplayName(): string {
        return UnitAbbreviation.typeDisplayName;
    }

    get serverRoute(): string {
        return this.estimateId ? UnitAbbreviation.serverRouteEstimateUnitAbbreviations : UnitAbbreviation.serverRouteTwineUnitAbbreviations;
    }

    public getDefaultDescriptionOrName(): { fieldName: string, value: string } | undefined {
        let abbreviation = "";
        return { fieldName: UnitAbbreviation.nameof("abbreviation"), value: abbreviation };
    }

    public idChanged(idOriginal: number, idNew: number) {
        //let idOriginal = this.id;
        if (idNew != idOriginal) {
            if (this.estimate) {
                if (idOriginal) {
                    this.estimate.unitAbbreviations.removeById(idOriginal);
                }

                this.id = idNew;
                this.estimate.unitAbbreviations.add(this);
            }
        }
    }

    public uniqueCollisionOnFieldChange(fieldName: string, value: any) {
        let allUnitAbbreviations: Array<UnitAbbreviation> = [];
        if (this.estimate)
            allUnitAbbreviations = this.estimate.unitAbbreviations.getAll();

        if (fieldName != UnitAbbreviation.nameof("abbreviation"))
            return false;

        let abbreviation = value;

        if (abbreviation == "")
            return false;

        let collision = allUnitAbbreviations.any(unitAbbreviation => { return unitAbbreviation.id !== this.id && unitAbbreviation.abbreviation == abbreviation; });

        return collision;
    }

    // is the given field on this item in the incomplete state
    public isFieldNameIncomplete(fieldName: string): boolean {
        if (fieldName === UnitAbbreviation.nameof("abbreviation")) {
            if (this.isIncomplete) {
                if (!this.abbreviation)
                    return true;
            }
        }

        return false;
    }
}
