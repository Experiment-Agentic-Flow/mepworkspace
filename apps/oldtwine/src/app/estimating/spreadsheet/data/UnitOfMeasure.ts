import { EstimatingEntity, EstType } from './EstRec'
import { Estimate } from './Estimate'
import { EstimateItem } from './EstimateItem'
import { UnitAbbreviation } from './UnitAbbreviation'
import { UnitType } from './UnitType'
import { FieldUtils, FieldInfo, FieldsLoader } from './FieldInfo'
import { ViewRecGroupType, FieldValueRec, ViewRecParent } from '../view/ViewUtils'
import { RepositoryById } from "./RepositoryById";

export class UnitOfMeasureBase extends EstimatingEntity {
    name: string;
    definition: string;
    unitTypeId: number;
}

export class UnitOfMeasure extends UnitOfMeasureBase implements FieldValueRec {
    static typeId: string = "B026F72B-F712-4954-AD7D-00FF5BE7ED32";
    static nameof = (name: keyof UnitOfMeasure) => name; // safe way of referencing field names as strings - Intellisense and compiler will complain if name not valid
    static typeDisplayName = "Unit Of Measure";  // TODO: nomenclature
    static serverRouteEstimateUnitOfMeasures = "estimating/estimateunitofmeasures";
    static serverRouteTwineUnitOfMeasures = "estimating/twineunitofmeasures";

    public unitAbbreviations: RepositoryById<UnitAbbreviation>;
    public unitType: UnitType;

    constructor(estimateOrEstimateId: number | Estimate, id: number, name: string, definition: string) {
        super(estimateOrEstimateId, UnitOfMeasure.typeId, id);

        this.name = name;
        this.definition = definition;

        this.initialize();
    }

    private initialize() {

        if (this.unitAbbreviations == undefined)
            this.unitAbbreviations = new RepositoryById<UnitAbbreviation>(ua => this.addAbbreviation(this, ua), undefined);

        if (this.order == 0)
            this.order = this.id;
    }

    static promoteJSONRec(record: Object, estimate: Estimate | undefined): UnitOfMeasure {
        let unitOfMeasure = record as UnitOfMeasure;

        Object.setPrototypeOf(unitOfMeasure, UnitOfMeasure.prototype);

        if (estimate != undefined) {
            unitOfMeasure.estimate = estimate;
            unitOfMeasure.estimateId = estimate.id;
        }

        unitOfMeasure.typeId = UnitOfMeasure.typeId;
        unitOfMeasure.groupType = ViewRecGroupType.None;

        unitOfMeasure.initialize();

        return unitOfMeasure;
    }

    static defaultRecord(): UnitOfMeasure {
        let defaultRec = EstimatingEntity.defaultRecord() as UnitOfMeasure;

        Object.setPrototypeOf(defaultRec, UnitOfMeasure.prototype);

        defaultRec.id = 0;
        defaultRec.estimateId = 0;
        defaultRec.unitTypeId = 0;

        defaultRec.order = 0;

        defaultRec.name = "";
        defaultRec.definition = "";
        
        return defaultRec;
    }

    public defaultObjectKeys(): string[] {
        return Object.keys(UnitOfMeasure.defaultRecord());
    }

    private addUnitAbbreviation(unitOfMeasure: UnitOfMeasure, unitAbbreviation: UnitAbbreviation) {
        unitAbbreviation.unitOfMeasure = unitOfMeasure;
        unitAbbreviation.unitOfMeasureId = unitOfMeasure.id;
        unitAbbreviation.estimate = unitOfMeasure.estimate;
        unitAbbreviation.estimateId = unitOfMeasure.estimate == undefined ? 0 : unitOfMeasure.estimate.id;
    }

    // return a UnitOfMeasure that is safe for calling JSON.stringify, that has just
    // the basic properties with no object references, privates, getter/setters etc.
    public jsonAble(): UnitOfMeasure {
        return EstimatingEntity.cloneFromDefaultKeys(this) as UnitOfMeasure;
    }

    public getAllChildren(typeId: string): UnitAbbreviation[] {
        return this.unitAbbreviations.getAll();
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
        const noName = this.name === undefined || this.name === null || this.name === "";
        return noName;
    }

    get typeDisplayName(): string {
        return UnitOfMeasure.typeDisplayName;
    }

    get serverRoute(): string {
        return this.estimateId ? UnitOfMeasure.serverRouteEstimateUnitOfMeasures : UnitOfMeasure.serverRouteTwineUnitOfMeasures;
    }

    private addAbbreviation(unitOfMeasure: UnitOfMeasure, unitAbbreviation: UnitAbbreviation) {
        unitAbbreviation.unitOfMeasure = unitOfMeasure;
        unitAbbreviation.unitOfMeasureId = unitOfMeasure.id;
        unitAbbreviation.estimate = unitOfMeasure.estimate;
        unitAbbreviation.estimateId = unitOfMeasure.estimate == undefined ? 0 : unitOfMeasure.estimate.id;
    }

    public getDefaultDescriptionOrName(): { fieldName: string, value: string } | undefined {
        let name = "(new Unit Of Measure)";// TODO: nomenclature
        return { fieldName: UnitOfMeasure.nameof("name"), value: name };
    }

    public idChanged(idOriginal: number, idNew: number) {
        if (idNew != idOriginal) {
            if (this.estimate) {
                if (idOriginal) {
                    this.estimate.unitOfMeasures.forEach(uom => {
                        uom.unitAbbreviations.forEach(ua => {
                            if (ua.unitOfMeasureId == idOriginal)
                                ua.unitOfMeasureId = idNew;
                        });
                    });

                    this.estimate.unitOfMeasures.removeById(idOriginal);
                }

                this.id = idNew;
                this.estimate.unitOfMeasures.add(this);
            }
        }
    }

    public uniqueCollisionOnFieldChange(fieldName: string, value: any) {
        let allUnitOfMeasures: Array<UnitOfMeasure>;

        if (this.estimate)
            allUnitOfMeasures = this.estimate.unitOfMeasures.getAll();
        else {
            // TODO: get the twine-level set of units
            allUnitOfMeasures = [];
        }
        if (fieldName != UnitOfMeasure.nameof("name"))
            return false;

        let name = value;

        if (name == "")
            return false;

        let collision = allUnitOfMeasures.any(unitOfMeasure => { return unitOfMeasure.id !== this.id && unitOfMeasure.name == name; });

        return collision;
    }

    public getFieldValue(fieldName: string): any {
        let value = FieldUtils.getValueFromPropertyPath(this, fieldName);
        return value;
    }

    // satisfy ViewRecParent
    public getFieldInfoList(typeId: string): FieldInfo[] {

        if (typeId == UnitOfMeasure.typeId)
            return FieldsLoader.getUnitOfMeasureFieldInfos();

        return [];
    }

    public recalcOnFieldChange(fieldNameChanged: string): void {
        // nothing to do
    }

    // return a list of fields that this type of record has - this is mainly for view editing and also error messages
    public getTypeFieldInfos(): FieldInfo[] {
        return FieldsLoader.getUnitOfMeasureFieldInfos();
    }
        
    // is the given field on this item in the incomplete state
    public isFieldNameIncomplete(fieldName: string): boolean {
        if (fieldName === UnitOfMeasure.nameof("name")) {
            if (this.isIncomplete) {
                if (!this.name)
                    return true;
            }
        }

        return false;
    }
}
