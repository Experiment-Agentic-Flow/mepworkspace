import { EstimatingEntity } from './EstRec'
import { Estimate } from './Estimate'
import { WbsType, WbsTypeFlags } from './WbsType'
import { ViewUtils, ViewRecGroupType } from '../view/ViewUtils'
import { DataType } from 'wijmo/wijmo'
import { FieldUtils, FieldsLoader, FieldInfo } from './FieldInfo'
import { ViewSortInfo } from '../view/ViewInfo'


export enum WbsItemFlags {
    None = 0,
    IsUnassignedWbs = 1 << 0,
}

export class WbsItemBase extends EstimatingEntity {
    wbsTypeId: number;

    parentWbsId: number; // if this is a hierachical WBS

    code: string;
    name: string;
    wbsFlags: WbsItemFlags;
    quantity: number;
    unit: string;
    unitPrice: number;
    total: number;
}


export class WbsItem extends WbsItemBase {
    static typeId: string = "500B39E6-0AF5-4BA6-913D-CF3ABD83D21E";
    static nameof = (name: keyof WbsItem) => name;
    static typeDisplayName = "Wbs Item"; // nomenclature
    static serverRoute = "estimating/estimatewbses";
    // Must match that of EstimateWbs
    static maxNameLength: number = 200;

    // connect these as soon as viable
    private _wbsType: WbsType | undefined;
    private _parentWbsItem: WbsItem | undefined;  // if this is a hierachical WBS
    public costTypeTotals: Object; // used by JobCostCategory

    constructor(estimateOrEstimateId: number | Estimate, id: number = 0, name?: string, wbsTypeOrWbsTypeId?: WbsType | number, parentWbsItemId?: number) {
        super(estimateOrEstimateId, WbsItem.typeId, id);

        this.name = name ? name :"";
        if (typeof parentWbsItemId == "number")
            this.parentWbsItemId = parentWbsItemId as number;

        if (typeof wbsTypeOrWbsTypeId == "number") {
            this.wbsTypeId = wbsTypeOrWbsTypeId as number;

        } else if (wbsTypeOrWbsTypeId instanceof WbsType) {
            this.wbsType = wbsTypeOrWbsTypeId;
            this.wbsTypeId = this.wbsType.id;

            if (this.wbsType.wbsItemsHaveCodes)
                this.code = "";

            this.wbsType.wbsItems.add(this);
        }

        this.initialize();
    }

    private initialize() {

        if (this.order == 0)
            this.order = this.id;
    }

    // this is one of the fields that are still name-misalligned with the server
    get parentWbsItemId(): number {
        return this.parentWbsId;
    }

    set parentWbsItemId(value: number) {
        this.parentWbsId = value;
    }

    // this is one of the fields that are still name-misalligned with the server
    get wbsItemFlags(): number {
        return this.wbsFlags;
    }

    set wbsItemFlags(value: number) {
        this.wbsFlags = value;
    }

    static promoteJSONRec(record: Object, estimate: Estimate | undefined): WbsItem {
        let wbsItem = record as WbsItem;

        Object.setPrototypeOf(wbsItem, WbsItem.prototype);
        if (estimate != undefined) {
            wbsItem.estimate = estimate;
            wbsItem.estimateId = estimate.id;
        }

        wbsItem.typeId = WbsItem.typeId;
        wbsItem.groupType = ViewRecGroupType.None;

        wbsItem.initialize();

        return wbsItem;
    }

    // The default record has all basic fields (number, boolean, string, Date) assigned with a default value.
    // The main point of this is so that we can enumerate the basic fields of a record.
    // This is easy to do in C# since the fields are queryable properties of the class, but not so in Typescript/Javascript.
    // So defaultObjectKeys() uses the defaultRecord to get a list of field names.
    static defaultRecord(): WbsItem {
        let defaultRec = EstimatingEntity.defaultRecord() as WbsItem;

        Object.setPrototypeOf(defaultRec, WbsItem.prototype);

        defaultRec.id = 0;
        defaultRec.estimateId = 0;

        defaultRec.parentWbsId = 0;
        defaultRec.wbsTypeId = 0;

        defaultRec.order = 0;

        defaultRec.code = "";
        defaultRec.name = "";
        defaultRec.wbsFlags = 0;
        defaultRec.quantity = 0;
        defaultRec.unit = "";
        defaultRec.unitPrice = 0;
        defaultRec.total = 0;

        return defaultRec;
    }

    public defaultObjectKeys(): string[] {
        return Object.keys(WbsItem.defaultRecord());
    }

    // return a WbsItem that is safe for calling JSON.stringify, that has just
    // the basic properties with no object references, privates, getter/setters etc.
    jsonAble(): WbsItem {
        return EstimatingEntity.cloneFromDefaultKeys(this) as WbsItem;
    }

    thisTypeOfRecordHasOrderField(): boolean {
        return true;
    }

/*
    static createBlankItem(estimate: Estimate, parentOpt?: EstimatingEntity): EstimatingEntity {

        if (parentOpt instanceof WbsType)
            throw "Must have a WbsType";

        const wbsType = parentOpt as WbsType;
        const wbsItem = new WbsItem(estimate, estimate.getNextNewRecordId());
        wbsItem.wbsType = wbsType;
        wbsItem.wbsTypeId = wbsType.id;

        wbsItem.name = "(new " + wbsType.name + " item)";  // TODO: nomenclature
        if (wbsType.wbsItemsHaveCodes)
            wbsItem.code = "";

        wbsType.addWbsItem(wbsItem);

        return wbsItem;
    }
    */

    // Does this record satisfy the rules that would allow it to be created in the DB?  If not,
    // then this record will go in a "pending" list and will get created when it is no longer incomplete
    public get isIncomplete(): boolean {
        const noCode = this.code === undefined || this.code === null || this.code === "";
        const noName = this.code === undefined || this.code === null || this.code === "";

        if (this.isUnassignedWbsItem)
            return false;

        // TODO: resolve when we make afinal determination on WBS coding
        if (this.wbsType) {
            if (this.wbsType.wbsItemsHaveCodes) {
                return noCode;
            } else {
                return noName;
            }
        }

        // this is Rich's preferernce for coding rules
        return noCode && noName;
    }

    get parentWbsItem(): WbsItem | undefined {
        let parentWbsItem = this._parentWbsItem;

        if (!parentWbsItem && this.parentWbsItemId && this.wbsType) {
            let parentWbsItemId = this.parentWbsItemId;
            let parentWbsType = this.wbsType.parentWbsType;
            if (parentWbsType) {
                let wbsItems = parentWbsType.wbsItems.getAll();
                parentWbsItem = wbsItems.firstOrDefault(wbsItem => wbsItem.id == parentWbsItemId);
                if (parentWbsItem)
                    this._parentWbsItem = parentWbsItem;
            }
        }

        return parentWbsItem;
    }
    
    set parentWbsItem(wbsItem: WbsItem | undefined) {
        this._parentWbsItem = wbsItem;
        if (wbsItem)
            this.parentWbsItemId = wbsItem.id;
        else
            this.parentWbsItemId = 0;
    }

    set wbsType(value: WbsType | undefined) {
        this._wbsType = value;
        this.wbsTypeId = value ? value.id : 0;
    }

    get wbsType(): WbsType | undefined {
        return this._wbsType;
    }

    get typeDisplayName(): string {
        return WbsItem.typeDisplayName;
    }

    get serverRoute(): string {
        return WbsItem.serverRoute;
    }

    get isUnassignedWbsItem(): boolean {
        let flags = this.wbsItemFlags;

        return (flags & WbsItemFlags.IsUnassignedWbs) !== 0;
    }

    get hasKeyQtyType(): boolean {
        //TODO: implement when we add keyqtyytypes
        return false;
    }

    get codeAndName(): string {
        let result = "";

        if (this.code)
            result += this.code;

        result += "\t";

        if (this.name)
            result += this.name;

        return result;
    }

    set codeAndName(value: string) {
        if (value) {
            let parts = value.split("\t");
            if (parts.length > 0) {
                this.code = parts[0];

                if (parts.length > 1) {
                    this.name = parts[1];
                }
            }
        }
    }

    public idChanged(idOriginal: number, idNew: number): void {
        //let idOriginal = this.id;
        if (idNew !== idOriginal) {
            if (this.estimate) {
                this.estimate.wbsItems.forEach(wi => { if (wi.parentWbsItemId == idOriginal) wi.parentWbsItemId = idNew; });
                this.estimate.wbsTypes.forEach(wt => { wt.wbsItems.forEach(wi => { if (wi.parentWbsItemId == idOriginal) wi.parentWbsItemId = idNew; }); });

                let wbsType = this.wbsType;
                if (!wbsType && this.wbsTypeId)
                    wbsType = this.wbsType = this.estimate.wbsTypes.getById(this.wbsTypeId);

                if (wbsType) {
                    wbsType.wbsItems.removeById(idOriginal);
                    this.id = idNew;
                    wbsType.wbsItems.add(this);
                }
            }
        }
    }

    public getDefaultDescriptionOrName(): { fieldName: string, value: string } | undefined {
        const nameof = <T>(name: keyof T) => name;
        let wbsType = this.wbsType;

        let name = wbsType == undefined ? "(new WBS item)" : "(new " + wbsType.name + " item)";// TODO: nomenclature
        return { fieldName: nameof<WbsItem>("name"), value: name };
    }

    public uniqueCollisionOnFieldChange(fieldName: string, value: any): boolean {
        if (!this.wbsType)
            return false;

        // NOTE: this is all the wbsItems of the given WbsType, not all the wbsItems in the estimate
        let allWbsItems = this.wbsType.wbsItems.getAll();

        const nameof = <T>(name: keyof T) => name;
        let isCodeField = fieldName == nameof<WbsItem>("code");
        let isNameField = fieldName == nameof<WbsItem>("name");
        let isWbsTypeField = fieldName == nameof<WbsItem>("wbsTypeId");

        if ( ! (isCodeField || isNameField || isWbsTypeField))
            return false;

        let code = this.code;
        if (isCodeField) {
            // no change made?
            if (code == value)
                return false;

            code = value;
        }

        let name = this.name;
        if (isNameField) {
            // no change made?
            if (name == value)
                return false;

            name = value;
        }

        let wbsTypeId = this.wbsTypeId;
        if (isWbsTypeField) {
            // no change made?
            if (wbsTypeId == value)
                return false;

            wbsTypeId = value;
        }

        let collision = false;

        if (this.wbsType) {
            let codeKey = (this.wbsType.wbsTypeFlags & WbsTypeFlags.CodeKey) != 0; 
            let nameKey = (this.wbsType.wbsTypeFlags & WbsTypeFlags.NameKey) != 0; 
            let test: (wbsItem: WbsItem) => boolean; 

            if (codeKey && nameKey) {
                if (code == "" && name == "")
                    return false;

                test = (wbsItem: WbsItem): boolean => {
                    return wbsItem.id != this.id && wbsItem.code == code && wbsItem.name == name && wbsItem.wbsTypeId == wbsTypeId;
                };
            } else if (codeKey) {
                if (code == "")
                    return false;

                test = (wbsItem: WbsItem): boolean => {
                    return wbsItem.id != this.id && wbsItem.code == code && wbsItem.wbsTypeId == wbsTypeId;
                };
            } else {
                if (name == "")
                    return false;

                test = (wbsItem: WbsItem): boolean => {
                    return wbsItem.id != this.id && wbsItem.name == name && wbsItem.wbsTypeId == wbsTypeId;
                };
            }

            collision = allWbsItems.any(test);
        }

        return collision;
    }

    totalsComplete(): void {
        let total = this.total;
        if (total == undefined)
            total = 0;

        this.unitPrice = 0;

        if (this.quantity)
            this.unitPrice = total / this.quantity;
    }

    public recalcOnFieldChange(fieldNameChanged: string): void {
        const nameof = <T>(name: keyof T) => name; // a simple way to let compiler catch misnamed fields
        const isGroupRow = this instanceof WbsItemGroupRow;
        let quantity = Object.defaultIfUndefined<number>(this.quantity, 0);
        const total = Object.defaultIfUndefined<number>(this.total, 0);

        if (!isGroupRow) {
            switch (fieldNameChanged) {
                case nameof<WbsItem>("quantity"): {
                    if (this.quantity)
                        this.unitPrice = total / this.quantity;
                    else
                        this.unitPrice = 0;
                    break;
                }

                case nameof<WbsItem>("unitPrice"): {
                    if (this.unitPrice)
                        this.quantity = total / this.unitPrice;
                    else
                        this.quantity = 0;

                    break;
                }

                case nameof<WbsItem>("total"): {
                    if (quantity != 0)
                        this.unitPrice = total / quantity;

                    break;
                }
            }
        } else {
            switch (fieldNameChanged) {
                case nameof<WbsItem>("quantity"):
                case nameof<WbsItem>("total"): {
                    const total = Object.defaultIfUndefined<number>(this.total, 0);
                    if (quantity != 0)
                        this.unitPrice = total / quantity;

                    break;
                }

                case nameof<WbsItem>("unitPrice"): {
                    const unitPrice = Object.defaultIfUndefined<number>(this.unitPrice, 0);
                    this.total = unitPrice * quantity;
                    break;
                }
            }
        }
    }

    public fieldChangeRequiresRecalc(fieldName: string): boolean {
        const nameof = <T>(name: keyof T) => name;

        if (fieldName == nameof<WbsItem>("code") || fieldName == nameof<WbsItem>("name"))
            return false;

        return true;
    }
    /*
    public userChangedField(fieldName: string, value: any): boolean {
        const oldValue = this.getFieldValue(fieldName);
        const newValue = value;
        const oldType = typeof oldValue;
        const newType = typeof newValue;

        // was there a change actually made?
        if (oldValue === newValue)
            return false;

        // was there a change actually made (if we treat undefined original value as default type value)?
        if (oldValue === undefined) {
            if (newValue === 0 || newValue === "" || newValue === false)
                return false;
        }

        if (this.uniqueCollisionOnFieldChange(fieldName, value)) {
            this.reportFieldChangeUniquenessError(fieldName, value);
            return false;
        }

        //Logger.assert(oldType === newType, "Old and new have different types: " + oldType + ", " + newType);

        this.setFieldValue(fieldName, newValue);

        if (this.fieldChangeRequiresRecalc(fieldName)) {
            this.recalcOnFieldChange(fieldName);
        }

        return true;
    }
*/

    get totalingFields(): string[] {
        const nameof = <T>(name: keyof T) => name;
        let fields: string[] = [nameof<WbsItem>("total")];

        if (this.estimate && this.wbsType && this.wbsType.isJobCostCategoryType) {
            //let costTypes = this.estimate.getCostTypesAsArray();
            this.estimate.costTypes.forEach(costType => {
                let fieldName = nameof<WbsItem>("costTypeTotals") + "." + costType.code + "." + nameof<WbsItemCostTypeTotal>("total");
                fields.push(fieldName);
            });
        }

        return fields;
    }

    // copy the "normal" unique fields from an WbsItem to this
    clone(copyFrom: EstimatingEntity): void {
        let keys = this.defaultObjectKeys();
        for (let propName in copyFrom) {
            if (keys.lastIndexOf(propName) >= 0) {
                this[propName] = copyFrom[propName];
            }
        }
    }

    public fieldChangeAllowed(fieldName: string): boolean {
        let allowed = true;

        if (!this.estimate)
            return false;

        // basic rule - cannot edit grandtotal row
        allowed = (this.groupType !== ViewRecGroupType.GrandTotal);

        if (allowed) {
            // TODO: this is the basics, may beed to add to these tests 
            const nameof = <T>(name: keyof T) => name;
            switch (fieldName) {
                case nameof<WbsItem>("total"):
                case nameof<WbsItem>("unitPrice"):
                {
                    allowed = !this.hasKeyQtyType;
                    break;
                }

                case nameof<WbsItem>("name"):
                case nameof<WbsItem>("code"):
                {
                    allowed = !this.isUnassignedWbsItem;
                    break;
                }
            }
        }

        return allowed;
    }

    getFieldValue(fieldName: string): any {
        if (this.groupType == ViewRecGroupType.GrandTotal) {
            const nameof = <T>(name: keyof T) => name;
            if (fieldName != nameof<WbsItem>("name") && this.wbsType != undefined) {
                let fieldInfo = this.wbsType.wbsItemFieldInfos.find(v => v.fieldName == fieldName);
                if (fieldInfo && fieldInfo.dataType != DataType.Number)
                    return undefined;
            }
        }

        let value = FieldUtils.getValueFromPropertyPath(this, fieldName);

        return value;
    }

    isUnassignedField(fieldName: string): boolean {
        const nameof = <T>(name: keyof T) => name;
        const parentWbsItemText = nameof<WbsItem>("parentWbsItem");
        let parentWbsItem: WbsItem | undefined;

        if (fieldName == parentWbsItemText)
            parentWbsItem = this.parentWbsItem;
        else {
            const wbsItemsDot = parentWbsItemText + ".";
            if (fieldName.startsWith(wbsItemsDot)) {
                if (fieldName.endsWith(parentWbsItemText)) {
                    parentWbsItem = FieldUtils.getValueFromPropertyPath(this, fieldName) as WbsItem;
                } else {
                    let parts = fieldName.split(".");
                    fieldName = "";
                    for (let ix = 0; ix < parts.length - 1; ++ix)
                        fieldName += parts[ix];

                    parentWbsItem = FieldUtils.getValueFromPropertyPath(this, fieldName) as WbsItem;
                }
            }
        }

        if (parentWbsItem == undefined || parentWbsItem.isUnassignedWbsItem)
            return true;

        return false;
    }


    public copyFieldValue(entityFrom: EstimatingEntity, fieldName: string): any {

        // when copying a wbsItem's parent wbsItem fields, since wbsItem's are by ref, we just copy the ref, not the field
        const nameof = <T>(name: keyof T) => name;
        const parentWbsItem = nameof<WbsItem>("parentWbsItem");
        const wbsItemsDot = parentWbsItem + ".";
        if (fieldName.startsWith(wbsItemsDot)) {
            fieldName = parentWbsItem;
        }

        const value = entityFrom.getFieldValue(fieldName);
        if (typeof value == "undefined")
            return value;


        return this.setFieldValue(fieldName, value);
    }

    // return a list of fields that this type of record has - this is mainly for view editing and also error message nomanclature
    getTypeFieldInfos(): FieldInfo[] {
        // there is a cached verions of this on the wbsType
        if (this.wbsType)
            return this.wbsType.wbsItemFieldInfos;

        return FieldsLoader.getWbsTypeFieldInfos(this.estimate);
    }

    public clearWbsItemTotal() {
        this.total = 0;
        this.unitPrice = 0;
        if (this.costTypeTotals) {
            for (let prop in this.costTypeTotals) {
                let wbsItemCostTypeTotal = this.costTypeTotals[prop] as WbsItemCostTypeTotal;
                wbsItemCostTypeTotal.total = 0;
                wbsItemCostTypeTotal.unitPrice = 0;
            }
        }
    }

    public addToWbsItemCostTypeTotals(code: string, valueToAdd: number) {
        if (valueToAdd) {
            if (!this.costTypeTotals)
                this.costTypeTotals = {};

            let wbsItemCostTypeTotal = this.costTypeTotals[code] as WbsItemCostTypeTotal;
            if (!wbsItemCostTypeTotal) {
                wbsItemCostTypeTotal = new WbsItemCostTypeTotal(0, 0);
                this.costTypeTotals[code] = wbsItemCostTypeTotal;
            }

            wbsItemCostTypeTotal.total += valueToAdd;
            wbsItemCostTypeTotal.unitPrice = 0;
            if (this.quantity)
                wbsItemCostTypeTotal.unitPrice = wbsItemCostTypeTotal.total / this.quantity;
        }
    }

    // is the given field on this item in the incomplete state
    isFieldNameIncomplete(fieldName: string): boolean {
        const nameof = <T>(name: keyof T) => name;
        if (fieldName === nameof<WbsItem>("code")) {
            if (this.isIncomplete) {
                if (!this.code && this.wbsType && this.wbsType.wbsItemsHaveCodes)
                    return true;
            }
        } else if (fieldName === nameof<WbsItem>("name")) {
            if (this.isIncomplete) {
                if (!this.name && this.wbsType && ! this.wbsType.wbsItemsHaveCodes)
                    return true;
            }
        }

        return false;
    }

}

export class WbsItemCostTypeTotal {
    constructor(public total: number, public unitPrice: number) {
    }
}

// this is an idea for not carrying about a group type on an estrec
export class WbsItemGroupRow extends WbsItem {

    constructor(estimateOrEstimateId: number | Estimate, id: number = 0, parentWbsTypeOrWbsTypeId?: number | WbsType, parentWbsItemId?: number) {
        super(estimateOrEstimateId, id, "", parentWbsTypeOrWbsTypeId, parentWbsItemId);
    }

    totalsComplete(): void {
        const nameof = <T>(name: keyof T) => name;
        this.recalcOnFieldChange(nameof<WbsItem>("quantity"));
    }

    getFieldValue(fieldName: string): any {
        const nameof = <T>(name: keyof T) => name;
        let viewSortInfo = this.sorts as ViewSortInfo[];

        fieldName = ViewUtils.getOverrideFieldName(this, fieldName, viewSortInfo);

        let value = FieldUtils.getValueFromPropertyPath(this, fieldName);

        return value;
    }
}

// This is just an idea for a way to to show a hierachical grid of, for example CSI, and have a way
// to type into a placeholder row.  Purely speculative!
/*
export class WbsItemToAddPlaceholder extends WbsItem {

    constructor(estimateOrEstimateId: number | Estimate, id: number = 0, parentWbsTypeOrId: WbsType | number, parentWbsItemId?: number) {
        super(estimateOrEstimateId, id, "", parentWbsTypeOrId, parentWbsItemId);
    }

    getFieldValue(fieldName: string): any {
        const nameof = <T>(name: keyof T) => name;
        let value;

        if (fieldName == nameof<WbsItem>("name") && this.wbsType && ! this.wbsType.wbsItemsHaveCodes)
            value = "(enter a Name to create a new item)";
        else if (fieldName == nameof<WbsItem>("name") && this.wbsType && this.wbsType.wbsItemsHaveCodes)
            value = "(enter a Code to create a new item)";
        else
            value = FieldUtils.getValueFromPropertyPath(this, fieldName);

        return value;
    }

    rowCreated(row: Row): void {
        if (this.estimate && this.estimate.tempHideWbsItemEditRows)
            row.visible = false;
    }

    isUnassignedField(fieldName: string): boolean {
        const nameof = <T>(name: keyof T) => name;
        let result = false;

        if (fieldName == nameof<WbsItem>("name") && this.wbsType && !this.wbsType.wbsItemsHaveCodes)
            result = true;
        else if (fieldName == nameof<WbsItem>("code") && this.wbsType && this.wbsType.wbsItemsHaveCodes)
            result = true;

        return result;
    }

    public fieldChangeAllowed(fieldName: string): boolean {
        const nameof = <T>(name: keyof T) => name;
        let allowed = false;

        if (this.estimate == undefined)
            return false;

        if (fieldName == nameof<WbsItem>("name") && this.wbsType && !this.wbsType.wbsItemsHaveCodes)
            allowed = true;
        else if (fieldName == nameof<WbsItem>("code") && this.wbsType && this.wbsType.wbsItemsHaveCodes)
            allowed = true;
        
        return allowed;
    }

    public userChangedField(fieldName: string, value: any): boolean {
        if (this.uniqueCollisionOnFieldChange(fieldName, value)) {
            this.reportFieldChangeUniquenessError(fieldName, value);
            return false;
        }


        const nameof = <T>(name: keyof T) => name;
        const oldValue = this.getFieldValue(fieldName);
        const newValue = typeof value == "string" ? value : "";
        if (this.estimate) {
            let newItem = new WbsItem(this.estimate, this.estimate.getNextNewRecordId(), this.name, this.wbsType, this.parentWbsItem ? this.parentWbsItem.id : 0);
            if (newItem) {
                if (fieldName == nameof<WbsItem>("name") && this.wbsType && !this.wbsType.wbsItemsHaveCodes)
                    newItem.name = newValue;
                else if (fieldName == nameof<WbsItem>("code") && this.wbsType && this.wbsType.wbsItemsHaveCodes)
                    newItem.code = newValue;

                newItem.wbsTypeId = this.wbsTypeId;
                newItem.wbsType = this.wbsType;
                if (!newItem.wbsType && newItem.wbsTypeId)
                    newItem.wbsType = this.estimate.getWbsTypeById(newItem.wbsTypeId);

                if (newItem.wbsType != undefined) {
                    newItem.wbsType.addWbsItem(newItem);
                    this.estimate.newRecordCreated(newItem);
                }

                const message = {
                    id: "",
                    type: SpreadsheetMessages.insertRecordBefore,
                    isExternal: true,
                    content: {
                        recordType: newItem.getRecType(),
                        insertItemId: newItem.id,
                        beforeItemId: this.id,
                        editRows: true
                    }
                };

                this.estimate.messageService.sendMessage(message);
            }
        }

        return oldValue !== newValue;
    }
}
*/
