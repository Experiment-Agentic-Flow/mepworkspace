import { EstimatingEntity, EstType } from './EstRec'
import { Estimate } from './Estimate'
import { EstimateItem } from './EstimateItem'
import { UnitOfMeasure } from './UnitOfMeasure'
import { FieldUtils, FieldInfo, FieldsLoader } from './FieldInfo'
import { ViewRecGroupType, FieldValueRec, ViewRecParent } from '../view/ViewUtils'
import { RepositoryById } from "./RepositoryById";

export class UnitTypeBase extends EstimatingEntity {
    name: string;
    typeIndex: number;
}

export class UnitType extends UnitTypeBase implements FieldValueRec {
    static typeId: string = "A019A5C9-2A27-4676-B6A6-7D2963E513CE";
    static nameof = (name: keyof UnitType) => name; // safe way of referencing field names as strings - Intellisense and compiler will complain if name not valid
    static typeDisplayName = "Unit Type";  // TODO: nomenclature
    static serverRouteEstimateUnitTypes = "estimating/estimateunittypes";
    static serverRouteTwineUnitTypes = "estimating/twineunittypes";

    public unitOfMeasures: RepositoryById<UnitOfMeasure>;

    constructor(estimateOrEstimateId: number | Estimate, id: number, name: string) {
        super(estimateOrEstimateId, UnitType.typeId, id);

        this.name = name;

        this.initialize();
    }

    private initialize() {

        if (this.unitOfMeasures == undefined)
            this.unitOfMeasures = new RepositoryById<UnitOfMeasure>(ua => this.addUnitOfMeasure(this, ua), undefined);

        if (this.order == 0)
            this.order = this.id;
    }

    static promoteJSONRec(record: Object, estimate: Estimate | undefined): UnitType {
        let unitType = record as UnitType;

        Object.setPrototypeOf(unitType, UnitType.prototype);

        if (estimate != undefined) {
            unitType.estimate = estimate;
            unitType.estimateId = estimate.id;
        }

        unitType.typeId = UnitType.typeId;
        unitType.groupType = ViewRecGroupType.None;

        unitType.initialize();

        return unitType;
    }

    static defaultRecord(): UnitType {
        let defaultRec = EstimatingEntity.defaultRecord() as UnitType;

        Object.setPrototypeOf(defaultRec, UnitType.prototype);

        defaultRec.id = 0;
        defaultRec.estimateId = 0;

        defaultRec.order = 0;

        defaultRec.name = "";
        defaultRec.typeIndex = 0;

        return defaultRec;
    }

    public defaultObjectKeys(): string[] {
        return Object.keys(UnitType.defaultRecord());
    }

    private addUnitOfMeasure(unitType: UnitType, unitOfMeasure: UnitOfMeasure) {
        unitOfMeasure.unitType = unitType;
        unitOfMeasure.unitTypeId = unitType.id;
        unitOfMeasure.estimate = unitType.estimate;
        unitOfMeasure.estimateId = unitType.estimate == undefined ? 0 : unitType.estimate.id;
    }

    // return a UnitType that is safe for calling JSON.stringify, that has just
    // the basic properties with no object references, privates, getter/setters etc.
    public jsonAble(): UnitType {
        return EstimatingEntity.cloneFromDefaultKeys(this) as UnitType;
    }

    public getAllChildren(typeId: string): UnitOfMeasure[] {
        return this.unitOfMeasures.getAll();
    }

    /*
        static createBlankItem(estimate: Estimate, parentOpt?: EstimatingEntity): EstimatingEntity {
            const unitType = new UnitType(estimate, estimate.getNextNewRecordId(), "(new wbs type)", "", 0);  // TODO: nomenclature
            estimate.setWbsType(unitType);
            return unitType;
        }
    */

    // Does this record satisfy the rules that would allow it to be created in the DB?  If not,
    // then this record will go in a "pending" list and will get created when it is no longer incomplete
    public get isIncomplete(): boolean {
        const noName = this.name === undefined || this.name === null || this.name === "";
        return noName;
    }

    get typeDisplayName(): string {
        return UnitType.typeDisplayName;
    }

    get serverRoute(): string {
        return this.estimateId ? UnitType.serverRouteEstimateUnitTypes : UnitType.serverRouteTwineUnitTypes;
    }

    public getDefaultDescriptionOrName(): { fieldName: string, value: string } | undefined {
        let name = "(new Unit Of Measure)";// TODO: nomenclature
        return { fieldName: UnitType.nameof("name"), value: name };
    }

    public idChanged(idOriginal: number, idNew: number) {
        if (idNew != idOriginal) {
            if (this.estimate) {
                if (idOriginal) {
                    this.estimate.unitOfMeasures.forEach(uom => {
                        if (uom.unitTypeId == idOriginal)
                            uom.unitTypeId = idNew;
                    });
              
                    this.estimate.unitTypes.removeById(idOriginal);
                }

                this.id = idNew;
                this.estimate.unitTypes.add(this);
            }
        }
    }

    public uniqueCollisionOnFieldChange(fieldName: string, value: any) {
        let allUnitTypes: Array<UnitType>;

        if (this.estimate)
            allUnitTypes = this.estimate.unitTypes.getAll();
        else {
            // TODO: get the twine-level set of units
            allUnitTypes = [];
        }

        if (fieldName != UnitType.nameof("name"))
            return false;

        let name = value;

        if (name == "")
            return false;

        let collision = allUnitTypes.any(unitType => { return unitType.id !== this.id && unitType.name == name; });

        return collision;
    }


    public getFieldValue(fieldName: string): any {
        let value = FieldUtils.getValueFromPropertyPath(this, fieldName);
        return value;
    }

    // satisfy ViewRecParent
    public getFieldInfoList(typeId: string): FieldInfo[] {

        if (typeId == UnitType.typeId)
            return FieldsLoader.getUnitTypeFieldInfos();

        return [];
    }

    public recalcOnFieldChange(fieldNameChanged: string): void {
        // nothing to do
    }

    // return a list of fields that this type of record has - this is mainly for view editing and also error message
    public getTypeFieldInfos(): FieldInfo[] {
        return FieldsLoader.getUnitTypeFieldInfos();
    }

    // is the given field on this item in the incomplete state
    public isFieldNameIncomplete(fieldName: string): boolean {
        if (fieldName === UnitType.nameof("name")) {
            if (this.isIncomplete) {
                if (!this.name)
                    return true;
            }
        }


        return false;
    }
}
