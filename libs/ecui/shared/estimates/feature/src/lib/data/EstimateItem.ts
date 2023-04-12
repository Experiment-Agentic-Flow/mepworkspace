import { EstimatingEntity, EstimatingGroupEntity } from "./TwineRec";
import { Estimate } from "./Estimate";
import { WbsHierarchy } from "./WbsHierarchy";
import { WbsType } from "./WbsType";
import { WbsItem } from "./WbsItem";
import { CostItem, CostItemBase } from "./CostItem";
import { CostType } from "./CostType";
import { DataType, FieldChange, nameof, CanvasLink} from "@hcworkspace/ecui/utils-common";
import { ViewSortInfo, GroupOverrideUtils } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/view/view-info';
import { ViewGroupRow, ViewGroupEndRow, ViewRow } from "libs/ecui/ui-common/src/lib/components/spreadsheet/view/view-row";
import { ViewRec, ViewGroupRec, ViewRecGroupType } from "libs/ecui/ui-common/src/lib/components/spreadsheet/view/view-rec";
import { ChangeMethod } from "libs/ecui/utils-common/src/lib/components/change/change-method";
import { FieldInfo, FieldValueRec } from "@hcworkspace/ecui/utils-common";
import { TypeId } from "./TypeId";
import { Undefined } from "@hcworkspace/ecui/utils-common";;
import { DisplayCategory } from "@hcworkspace/ecui/utils-common";
import { Formula } from "@hcworkspace/ecui/shared/formulas/model";
import { FieldPath } from "@hcworkspace/ecui/utils-common";
import { AddSubtractZero, TrackableChangeUpdate } from "@hcworkspace/ecui/ui-common";
import { Cost, CostCategory, Item } from "@hcworkspace/ecui/shared/cost-library/data-access";
import { UnitWithCode } from "@hcworkspace/ecui/shared/units/data-access";
import { Pass, PassTable, PassType, PassValue } from "./pass";
// tslint:disable:member-ordering

export class EstimateItemBase extends EstimatingEntity {
    constructor(estimateOrEstimateId: string | Estimate, id: string) {
        super(estimateOrEstimateId, TypeId.EstimateItem, id);
    }

    // where this estimate item came from
    costLibraryId: string;
    costLibraryItemId: string;
    
    createdOn: Date;
    lastModifiedOn: Date;
    createdBy: string;
    //lastModifiedBy: string;

    formulaId: string;

    code: string;
    description: string;

    //takeoffQuantity: number;
    protected _takeoffQuantity: number;
    get takeoffQuantity(): number { return this._takeoffQuantity; }
    set takeoffQuantity(value: number) { this._takeoffQuantity = value; }

    //takeoffQuantityAdjusted: number;
    protected _takeoffQuantityAdjusted: number;
    get takeoffQuantityAdjusted(): number { return this._takeoffQuantityAdjusted; }
    set takeoffQuantityAdjusted(value: number) { this._takeoffQuantityAdjusted = value; }

    //takeoffQuantityMultiplier: number;
    protected _takeoffQuantityMultiplier: number;
    get takeoffQuantityMultiplier(): number { return this._takeoffQuantityMultiplier; }
    set takeoffQuantityMultiplier(value: number) { this._takeoffQuantityMultiplier = value; }

    //takeoffUnit: string;
    protected _takeoffUnit: string;
    get takeoffUnit(): string { return this._takeoffUnit; }
    set takeoffUnit(value: string) { this._takeoffUnit = value; }

    protected _keyQuantityType: string;
    get keyQuantityType(): string { return this._keyQuantityType; }
    set keyQuantityType(value: string) { this._keyQuantityType = value; }
    totalUnitCost: number;
    total: number;
    grossUnitCost: number;
    grossTotal: number;
    partNumber: string;
    priceCode: string;
    note: string;
    memo: string;
    imageId: string;
    imageName: string;
    isTaxable: boolean;
    // these is for the DTOs only!!!
    costs: { [costTypeCode: string]: CostItemBase };

    // this is for the DTOs only!!!
    workBreakDownIds: { [wbsTypeCode: string]: string };
    
    //canvasLinks: { [passNumberAndVariableName: string]: CanvasLink };

    //passNumber = 0;

    passesByNumber: { [passNumberAsString: string]: Pass } = {};


    // TODO: This is experimental
    // if has a value this is an assembly member
    parentItemId: string;

    // TODO: This is experimental
    // if has a value,  this is an assembly header
    assemblyHeaderId: string;
    assemblyMemberId: string;
   // typeId: string;
    takeoffId: string;
}

export class CostHistoryItem {
    percentage: number;
    amount: number;
    recommendation: number;
}

export class PassAndPassNumberKey {
  pass: Pass | undefined;
  key: string;

  constructor(pass: Pass | undefined, key: string) {
      this.pass = pass;
      this.key = key;
  }
}


export class CostItemAndFieldName {
    costItem: CostItem | undefined;
    fieldName: string;

    constructor(costItem: CostItem | undefined, fieldName: string) {
        this.costItem = costItem;
        this.fieldName = fieldName;
    }
}
/* TODO: Uncomment if needed
export class CostTypeAndFieldName {
    costType: CostType | undefined;
    fieldName: string;

    constructor(costType: CostType | undefined, fieldName: string) {
        this.costType = costType;
        this.fieldName = fieldName;
    }
}*/

export class CostItemAndCostType {
    costItem: CostItem | undefined;
    costType: CostType | undefined;

    constructor(costType: CostType | undefined, costItem: CostItem | undefined) {
        this.costItem = costItem;
        this.costType = costType;
    }
}

export class WbsItemAndWbsType {
  wbsItem: WbsItem | undefined;
  wbsType: WbsType | undefined;

  constructor(wbsType: WbsType | undefined, wbsItem: WbsItem | undefined) {
      this.wbsItem = wbsItem;
      this.wbsType = wbsType;
  }
}

export class WbsItemAndFieldName {
    wbsItem: WbsItem | undefined;
    fieldName: string;

    constructor(wbsItem: WbsItem | undefined, fieldName: string) {
        this.wbsItem = wbsItem;
        this.fieldName = fieldName;
    }
}

export class CostHistory {
    items: { [key: string]: CostHistoryItem };
}

export class EstimateItem extends EstimateItemBase {
    static typeId = TypeId.EstimateItem;
    static nameof = (name: keyof EstimateItem) => name;
    static typeDisplayName = "Estimate Item"; // nomenclature
    //static serverRoute = "estimating/estimateitems";
    //private _keyWbsItem: WbsItem | undefined;
    
    initializingWbsItems = false;

    wbsItemsByCode: { [wbsTypeCode: string]: WbsItem };
    costItemsByCode: { [costTypeCode: string]: CostItem };

    get isLinkedToCanvas(): boolean {
        //return (this.canvasLinks && Object.keys(this.canvasLinks).length) ? true : false;
        return Object.values(this.passesByNumber).any(pass => {
            return pass.values.any(pv => { return !!pv.annotationId; });    
        });
    }

    // get canvasLinksAsText(): string { 
    //   return (this.canvasLinks && Object.keys(this.canvasLinks).length) ? JSON.stringify(this.canvasLinks) : "";
    // }

    get numberOfPasses(): number { 
      return this.passesByNumber ? Object.keys(this.passesByNumber).length : 0;
    }

    public addEditPass(oldTakeoffQty: number, oldTakeoffUnit: string, newTakeoffQty: number, newTakeoffUnit: string): Pass {
      const passTable = new PassTable(this.passesByNumber);
      const passResult = new PassValue("", newTakeoffUnit, newTakeoffQty);

      const pass = passTable.createNewPass(PassType.Edit, "", [], passResult);
      const passKey = Pass.composePassNumberFieldName(pass.passNumber);
      this.passesByNumber[passKey] = pass; 
      this.passesByNumber = { ... this.passesByNumber }; // for when angular is listening     
      //passTable.passes = PassTable.loadPassesByNumber(this.passesByNumber);

      return pass;
    }



    //costCentersByCode: object;
    //private _costItems: CostItem[];

    // costItems on the estimateItem are not stored in a repository, they are just a distionary,
    // so we have this available as an easy way if you need all the costItems as an array.
    //public get costItemsAsArray(): CostItem[] {
    public getCostItemsAsArray(): CostItem[] {
        const ccis: CostItem[] = [];
        if (this.costItemsByCode) {
            Object.keys(this.costItemsByCode).forEach(key => ccis.push(this.costItemsByCode[key]));
        }

        return ccis;
    }

    //wbsItems: RepositoryById<WbsItem>;

    //costItems: RepositoryById<CostItem>;
    //costCenters: RepositoryById<CostCenter>;

    childItems: EstimateItem[];
    parentItems: EstimateItem[];

    costHistory: CostHistory;

    // tslint:disable-next-line: no-inferrable-types
    public isActive: boolean = true;

    public updateAlternateActivation(wbsItemOpt?: WbsItem): boolean {
        const numberOfAlternates = this.estimate.alternateWbsTypeCodes ? this.estimate.alternateWbsTypeCodes.length : 0;

        let isActive = this.isActive;
        if (numberOfAlternates === 0)
            isActive = true;
        else if ( ! this.initializingWbsItems) {
            if (wbsItemOpt && numberOfAlternates === 1 && wbsItemOpt.wbsType.code === this.estimate.alternateWbsTypeCodes[0]) {
                if (this.wbsItemsByCode[wbsItemOpt.wbsType.code] === wbsItemOpt)
                    isActive = wbsItemOpt.isAlternateActive;
            } else {
                isActive = false; // at least one must be active
                for (let ix = 0; ix < this.estimate.alternateWbsTypeCodes.length; ++ix) {
                    const code = this.estimate.alternateWbsTypeCodes[ix];
                    const wbsItem = this.wbsItemsByCode[code];
                    if ( ! wbsItem) {
                      // this can happen when creating a new item
                      isActive = true;
                    } else if (wbsItem.isAlternateActive) {
                        isActive = true;
                        break;
                    }
                }
            }
        }

        const wasChanged = this.isActive !== isActive;
        this.isActive = isActive;

        if (wasChanged && ! isActive) {
            this.grossTotal = 0;
            this.grossUnitCost = 0;
            Object.values(this.costItemsByCode).forEach(costItem => {
                costItem.grossUnitCost = costItem.unitCostAdjusted;
                costItem.grossTotal = costItem.totalAdjusted;
                this.grossUnitCost += costItem.grossUnitCost;
                this.grossTotal += costItem.grossTotal;
            });
        }

        return wasChanged;
    }

    private formula: Formula;

    get formulaName(): string {
        if (!this.formulaId) {
            return "";
        }

        if (this.formula && this.formula.id === this.formulaId) {
            return this.formula.name;
        }

        //less than ideal, but this condition is here only so tests will go no further
        if (!this.id || this.id.length < 10) {
            return "Test";
        }

        if (this.estimate && this.estimate.formulaRepository) {
            this.formula = this.estimate.formulaRepository.getById(this.formulaId);
        }

        return this.formula?.name;
    }

    set formulaName(value: string) {
      if (this.estimate && this.estimate.formulaRepository) {
          this.formula = this.estimate.formulaRepository.firstOrDefault(f => f.name === value);
          this.formulaId = this.formula ? this.formula.id : "";
      }
    }

    static composeCreatedBy(userNameOpt?: string, userEmailOpt? : string) {
        const userName = userNameOpt ?? localStorage.getItem('userName');
        const userEmail = userEmailOpt ?? localStorage.getItem('userEmail');
  
        let createdBy = "";  

        if (userName && userEmail) 
            createdBy = userName + " <" + userEmail + ">";
        else if (userName) 
            createdBy = userName;
        else if (userEmail) 
            createdBy = userEmail;

        return createdBy;
    }
    /*
    formulaUnit: string;

    private _formulaDefinition: string;
    set formulaDefinition(value: string) {
        this._formulaDefinition = value;
    }

    get formulaDefinition(): string {

        if (this.assemblyHeaderId) {
            // nothing to do
        } else {

            let assemblyParent = this.parentItems.firstOrDefault(ei => !!ei.assemblyHeaderId); // find the parent that has an assemblyHeaderId

            if (assemblyParent) {
                if (this._formulaDefinition == undefined) {

                }
            } else {
                if (this.formulaId) {
                    if (this._formulaDefinition == undefined) {
                        // TODO: load the formula
                        this._formulaDefinition = "";
                        this._formulaVariables = [];
                    }
                } else {
                    // make a simple auto-formula
                    let variable = new Variable();
                    variable.name = this.takeoffUnit;
                    variable.unit = this.takeoffUnit;
                    this._formulaVariables.push(variable);
                    this._formulaDefinition = variable.name;
                }
            }
        }

        return this._formulaDefinition;
    }

    private _formulaVariables: Variable[];
    set formulaVariables(value: Variable[]) {
        this._formulaVariables = value;
    }

    get formulaVariables(): Variable[] {
        let variables: Variable[] = [];

        if (this.assemblyHeaderId) {
            variables = this._formulaVariables;
        } else {

            let assemblyParent = this.parentItems.firstOrDefault(ei => !!ei.assemblyHeaderId); // find the parent that has an assemblyHeaderId

            if (assemblyParent) {
                variables = assemblyParent.formulaVariables;
            } else {
                // TODO: load the formula
                this._formulaDefinition = "";
                this._formulaVariables = [];
                variables = this._formulaVariables;
            }
        }

        return variables;
    }
*/

    constructor(estimateOrEstimateId: string | Estimate, id: string) {
        super(estimateOrEstimateId, id);
        this.isNormalItem = true;
        this.initialize();
    }

    // May not need this if initialize is public
    public unitTestAccessToInititalize() {
        this.initialize();
    }

    private initialize() {
        this.childItems = [];
        this.parentItems = [];

        //if (!this.costCentersByCode)
        //    this.costCentersByCode = {};

        if (!this.costItemsByCode)
            this.costItemsByCode = {};

        if (!this.wbsItemsByCode)
            this.wbsItemsByCode = {};

        //this.costItems = new RepositoryById<CostItem>(costItem => this.addCostItemByCode(costItem), costItem => this.removeCostItemByCode(costItem));
        // this.wbsItems = new RepositoryById<WbsItem>(
        //     wbsItem => this.addWbsItemByCode(wbsItem),
        //     wbsItem => this.removeWbsItemByCode(wbsItem)
        // );
        //this.costCenters = new RepositoryById<CostCenter>(costCenter => { }, costCenter => { });

        // TODO remove this once we have this sorted out in the correct place
        if (this.takeoffQuantityMultiplier === 0 || this.takeoffQuantityMultiplier === undefined)
            this.takeoffQuantityMultiplier = 1;

        if (this.takeoffQuantity === undefined)
            this.takeoffQuantity = 0;

        this.takeoffQuantityAdjusted = this.takeoffQuantity * this.takeoffQuantityMultiplier;

        //if (this.order == 0)
        //    this.order = this.id;
    }

    // static promoteJSONRec(record: object, estimate: Estimate | undefined): EstimateItem {
    //     let estimateItem = record as EstimateItem;
    //     let test = false;

    //     if (typeof (record["id"]) == "number")
    //         record["id"] = record["id"].toString();

    //     Object.setPrototypeOf(estimateItem, EstimateItem.prototype);

    //     if (estimate != undefined) {
    //         estimateItem.estimate = estimate;
    //         estimateItem.estimateId = estimate.id;
    //     }

    //     estimateItem.typeId = EstimateItem.typeId;
    //     //estimateItem.groupType = ViewRecGroupType.None;

    //     estimateItem.initialize();

    //     return estimateItem;
    // }

    // DEV: Anyway to get rid of them?
    private static defaultEstimateItem: EstimateItem;
    private static defaultEstimateItemObject: object;

    // We maintain a default record has all basic fields (number, boolean, string, Date) assigned with a default value and
    // also a record that contains only the basic fields (be they properties or actual field)).
    // In C#, properties of a class are enumerable, but not so in Typescript/Javascript.
    // So defaultObjectKeys() uses the defaultObhect to get a list of field names.

    private static setUpEstItemDefaults() {
        const defaultEstimatingEntity = EstimatingEntity.defaultRecord();
        const defaultRec = { ...defaultEstimatingEntity } as EstimateItem;
        const defaultObject = {};
        Object.assign(defaultObject, EstimatingEntity.defaultObject());

        Object.setPrototypeOf(defaultRec, EstimateItem.prototype);

        defaultObject[EstimateItem.nameof("id")] = "";
        defaultObject[EstimateItem.nameof("estimateId")] = "";
        defaultObject[EstimateItem.nameof("parentItemId")] = "";
        defaultObject[EstimateItem.nameof("assemblyHeaderId")] = "";
        defaultObject[EstimateItem.nameof("assemblyMemberId")] = "";
        defaultObject[EstimateItem.nameof("formulaId")] = "";
        // Also these
        defaultObject[EstimateItem.nameof("costLibraryId")] = "";
        defaultObject[EstimateItem.nameof("costLibraryItemId")] = "";

        // TODO: decide if we will store this data in the takeoffService or load it as needed from the assembly or formula
        //defaultObject[EstimateItem.nameof("formulaUnit")] = "";
        //defaultObject[EstimateItem.nameof("formulaDefinition")] = "";
        //defaultObject[EstimateItem.nameof("formulaVariables")] = [];


        defaultObject[EstimateItem.nameof("order")] = 0;

        defaultObject[EstimateItem.nameof("code")] = "";
        defaultObject[EstimateItem.nameof("description")] = "";

        defaultObject[EstimateItem.nameof("takeoffQuantity")] = 0;
        defaultObject[EstimateItem.nameof("takeoffUnit")] = "";
        defaultObject[EstimateItem.nameof("takeoffQuantityAdjusted")] = 0;
        defaultObject[EstimateItem.nameof("takeoffQuantityMultiplier")] = 1;
        defaultObject[EstimateItem.nameof("totalUnitCost")] = 0;
        defaultObject[EstimateItem.nameof("total")] = 0;

        defaultObject[EstimateItem.nameof("keyQuantityType")] = "";

        defaultObject[EstimateItem.nameof("grossUnitCost")] = 0;
        defaultObject[EstimateItem.nameof("grossTotal")] = 0;

        defaultObject[EstimateItem.nameof("partNumber")] = "";
        defaultObject[EstimateItem.nameof("priceCode")] = "";
        defaultObject[EstimateItem.nameof("note")] = "";
        defaultObject[EstimateItem.nameof("memo")] = "";
        defaultObject[EstimateItem.nameof("imageId")] = "";
        defaultObject[EstimateItem.nameof("imageName")] = "";
        defaultObject[EstimateItem.nameof("isTaxable")] = false;
        defaultObject[EstimateItem.nameof("createdOn")] = new Date(0);
        defaultObject[EstimateItem.nameof("lastModifiedOn")] = new Date(0);
        defaultObject[EstimateItem.nameof("createdBy")] = "";
        defaultObject[EstimateItem.nameof("takeoffId")] = "";

        Object.assign(defaultRec, defaultObject);
        EstimateItem.defaultEstimateItem = defaultRec;
        EstimateItem.defaultEstimateItemObject = defaultObject;
    }

    // UT only
    static resetDefaults() {
        EstimateItem.defaultEstimateItem = undefined;
        EstimateItem.defaultEstimateItemObject = undefined;
    }

    static defaultRecord(): EstimateItem {
        if (EstimateItem.defaultEstimateItem === undefined)
            EstimateItem.setUpEstItemDefaults();

        return EstimateItem.defaultEstimateItem;
    }

    static defaultObject(): object {
        if (EstimateItem.defaultEstimateItemObject === undefined)
            EstimateItem.setUpEstItemDefaults();

        return EstimateItem.defaultEstimateItemObject;
    }

    static defaultObjectKeys(): string[] {
        if (EstimateItem.defaultEstimateItemObject === undefined)
            EstimateItem.setUpEstItemDefaults();

        return Object.keys(EstimateItem.defaultObject());
    }

    defaultObjectKeys(): string[] {
        return EstimateItem.defaultObjectKeys();
    }

    // JSON.stringify looks for this 'toJSON()' method
    public toJSON(): object {
        const json: object = {};
        const defaultKeys = this.defaultObjectKeys();

        defaultKeys.forEach(key => {
            if (this[key] !== undefined)
                json[key] = this[key];
        });    

        if (this.passesByNumber) {
          const passesByNumberKey = FieldPath.nameof<EstimateItem>("passesByNumber");    
          json[passesByNumberKey] = {};
          Object.keys(this.passesByNumber).forEach(key => {
              const pass = Pass.clone(this.passesByNumber[key]);
              json[passesByNumberKey][key] = JSON.parse(JSON.stringify(pass));
          });
        }        

        if (this.costItemsByCode) {
            const costKey = FieldPath.nameof<EstimateItem>("costItemsByCode");    
            json[costKey] = {};
            Object.keys(this.costItemsByCode).forEach(key => {
                const costItem = this.costItemsByCode[key];
                // catch empty items and skip them
                if ( ! CostItem.isCostItemEmpty(costItem)) {
                  json[costKey][key] = costItem.toJSON();
                }
            });
        }

        if (this.wbsItemsByCode) {
            const wbsKey = FieldPath.nameof<EstimateItem>("wbsItemsByCode");    
            json[wbsKey] = {};
            Object.keys(this.wbsItemsByCode).forEach(key => {
                const wbsItem = this.wbsItemsByCode[key];
                json[wbsKey][key] = wbsItem.toJSON();
            });
        }

        return json;
    }   


    toDto(sparse: boolean = false): object {
        const dto: any = {};
        const defaultEstimateItem = EstimateItem.defaultRecord();
        const defaultEstimateItemKeys = this.defaultObjectKeys();

        defaultEstimateItemKeys.forEach(key => {
            if (this[key] !== undefined)
                dto[key] = this[key];
            else if (!sparse) {
                if ( ! (key == EstimateItem.nameof("lastModifiedOn") || key == EstimateItem.nameof("createdOn")))
                    dto[key] = defaultEstimateItem[key];
            }
        });

        const passesKey = FieldPath.nameof<EstimateItemBase>("passesByNumber");
        dto[passesKey] = {};

        if (this.passesByNumber) {
            Object.keys(this.passesByNumber).forEach(key => {
                const pass = Pass.clone(this.passesByNumber[key]);
                dto[passesKey][key] = pass;
            });
        }

        const costKey = FieldPath.nameof<EstimateItemBase>("costs");
        dto[costKey] = {};
        if (this.costs && Object.keys(this.costs).length) {
            Object.keys(this.costs).forEach(key => {
                const cost = this.costs[key];
                // catch empty items and skip them
                if ( ! CostItem.isCostItemEmpty(cost)) {
                    const costItem = new CostItem(this.estimateId, "");
                    costItem.fromDto(cost);
                    dto[costKey][key] = costItem.toDto();
                }
            });
        } else if (this.costItemsByCode) {
            Object.keys(this.costItemsByCode).forEach(key => {
                const costItem = this.costItemsByCode[key];
                // catch empty items and skip them
                if ( ! CostItem.isCostItemEmpty(costItem)) {
                    dto[costKey][key] = costItem.toDto();
                }
            });
        }

        this.copyToWorkBreakDownIds();

        const wbsIdKey = FieldPath.nameof<EstimateItemBase>("workBreakDownIds");
        dto[wbsIdKey] = {};

        if (this.workBreakDownIds && Object.keys(this.workBreakDownIds).length) {
            dto[wbsIdKey] = this.workBreakDownIds;
        } else if (this.wbsItemsByCode) {
            Object.keys(this.wbsItemsByCode).forEach(key => {
                const wbsItem = this.wbsItemsByCode[key];
                if ( ! wbsItem.isUnassignedWbsItem)
                  dto[wbsIdKey][key] = wbsItem.id;
            });
        }
        return dto;
    }

    fromDto(dto: object, sparse: boolean = false): void {
        const defaultEstimateItem = EstimateItem.defaultRecord();
        const defaultEstimateItemKeys = this.defaultObjectKeys();
        const dtoCostsKey = FieldPath.nameof<EstimateItemBase>("costs");
        const takeoffUnitKeyWrong = "takeOffUnit";
        const dtoWorkBreakDownIdKey = FieldPath.nameof<EstimateItemBase>("workBreakDownIds");
        const dtoPassesByNumberKey = FieldPath.nameof<EstimateItemBase>("passesByNumber");

        defaultEstimateItemKeys.forEach(key => {
            if (dto[key] != undefined)
                this[key] = dto[key];
            else if (!sparse) {
                if ( ! (key == EstimateItem.nameof("lastModifiedOn") || key == EstimateItem.nameof("createdOn")))
                    this[key] = defaultEstimateItem[key];
            }
        });

        // fix potential case error that needs to be fixed in the CostLibrary someday, "takeoff" as a prefix should always lowercase
        if (dto[takeoffUnitKeyWrong] !== undefined)
            this.takeoffUnit = dto[takeoffUnitKeyWrong];

        this.passesByNumber = {};
        Object.assign(this.passesByNumber, dto[dtoPassesByNumberKey]);

            const costs = dto[dtoCostsKey];
        // if (costs) {
        //     Object.keys(costs).forEach(costTypeCode => {
        //         if (this.costItemsByCode[costTypeCode] == undefined)
        //             this.costItemsByCode[costTypeCode] = new CostItem(this.estimateId, "");
        //         this.costItemsByCode[costTypeCode].fromDto(costs[costTypeCode]);
        //     });
        // }
        if (costs) {
            this.costs = costs;
        } else {
            this.costs = {};
        }
        
        const workBreakDownIds = dto[dtoWorkBreakDownIdKey];
        if (workBreakDownIds)
            this.workBreakDownIds = workBreakDownIds;
        else
            this.workBreakDownIds = {};

        this.afterIdsLoaded();
    }

    afterIdsLoaded() {
      this.isAssemblyHeader = this.getIsAssemblyHeader();
      this.isAssemblyMember = this.getIsAssemblyMember();
    }

    static initializeCalculationValues(estimateItem: EstimateItem) {
        if (estimateItem.takeoffQuantityMultiplier === 0 || estimateItem.takeoffQuantityMultiplier === undefined)
            estimateItem.takeoffQuantityMultiplier = 1;

        if (estimateItem.takeoffQuantity !== undefined)
            estimateItem.takeoffQuantityAdjusted = estimateItem.takeoffQuantity * estimateItem.takeoffQuantityMultiplier;
        else
            estimateItem.takeoffQuantityAdjusted = 0;
    }

    loadFromWorkBreakDownIds() {
        try {
          this.initializingWbsItems = true;
          // copy in all the unassigned.  Many will get overwritten
          this.estimate.wbsTypes.forEach(wt => {
              this.updateWbsItemByCode(wt.unassignedWbsItem);
          });

          if (this.workBreakDownIds) {
            const wbsTypeCodes = Object.keys(this.workBreakDownIds);

          // wire up correctly
            wbsTypeCodes.forEach(wbsTypeCode => {
              const wbsItemId = this.workBreakDownIds[wbsTypeCode];
              let wbsItem = this.estimate.wbsItems.getById(wbsItemId);
              if (wbsItem) {
                    if (wbsTypeCode != wbsItem.wbsType.code) {
                      console.log("workBreakDownIds has old-style wbsCode keys, this will auto-correct but should be fixed at the source");
                    }

                  this.updateWbsItemByCode(wbsItem);
                  while (wbsItem.parentWbsItem) {
                      this.updateWbsItemByCode(wbsItem.parentWbsItem);
                      wbsItem = wbsItem.parentWbsItem;
                  }
              }
          });
          }
        } finally {
          this.initializingWbsItems = false;
          this.updateAlternateActivation();          
        }
    }

    copyToWorkBreakDownIds() {
        const wbsTypesToCopy = [];

        // select only the lowest level wbsTypes
        if (this.estimate) {
            // Reset only w/ valid estimate, or estimate duplication may face empty Ids
            this.workBreakDownIds = {};
            this.estimate.wbsTypes.forEach(wt => {
                if (!wt.wbsHierarchy) {
                    wbsTypesToCopy.push(wt);
                } else {
                    if (wt.wbsHierarchy.wbsTypes.last() === wt)
                        wbsTypesToCopy.push(wt);
                }
            });
        }

        wbsTypesToCopy.forEach(wbsType => {
            const wbsItem = this.wbsItemsByCode[wbsType.code];
            if (wbsItem && !wbsItem.isUnassignedWbsItem) {
                this.workBreakDownIds[wbsType.code] = wbsItem.id;
            }
        });
    }

    completeCostItems() {
        this.getCostItemsAsArray().forEach(costItem => {
            costItem.quantityAdjustmentMethod = costItem.costType.costAdjustmentMethod;
            costItem.costAdjustmentMethod = costItem.costType.costAdjustmentMethod;

            costItem.conversionAdjusted = costItem.calculateAdjustedQuantityFromBase(costItem.conversion);

            if (costItem.rate) {
                costItem.unitCost = costItem.rate * costItem.conversionAdjusted;
                costItem.unitCostAdjusted = costItem.calculateAdjustedCostFromBase(costItem.unitCost);
            } else {
                costItem.unitCostAdjusted = costItem.calculateAdjustedCostFromBase(costItem.unitCost);
            }
        });
    }

    public getDefaultValueByFieldName(fieldName: string): any {
      let value;
      if (FieldPath.countPathParts(fieldName) === 1)
        value = EstimateItem.defaultObject[fieldName];
      else {
        const cifn = this.getCostItemAndFieldName(fieldName);
        if (cifn) {
          value = cifn.costItem.getDefaultValueByFieldName(fieldName);
        }
      }

      return value;
    }

    // I think we will need an item code field at some point separate from the "code" field, but for now they are the same
    /*
    get itemCode(): string {
        return this.code;
    }
    set itemCode(itemCode: string) {
        this.code = itemCode;
    }
    */
    public get orderFieldName(): string | undefined {
        return EstimateItem.nameof("order");
    }

    // when we add WbsItem Quantities, this will change
    public get hasTakeoffQuantity(): boolean {
        if (this instanceof EstimateItemParentFooter)
            return false;

        if (this instanceof EstimateItemGroupRow) {
            // the spreadsheet grandtotal footer row does have a takeoffQuantity - by convention, it is the project size 
            if (this.groupType !==  ViewRecGroupType.GrandTotal)
                return false;
        }

        return true;
    }


    get hasHours(): boolean {
      if ( ! (this instanceof EstimateItemParentFooter)) {
        const costItems = Object.values(this.costItemsByCode);
        for (const costItem of costItems) {
          if (costItem.costType.hasHours && costItem.quantityAdjusted)
            return true;
        }
      }

      return false;
    }

    get hasTotalsPageTotalingValues(): boolean {
      if ( ! (this instanceof EstimateItemParentFooter)) {
        const costItems = Object.values(this.costItemsByCode);
        for (const costItem of costItems) {
          if (costItem.totalAdjusted || (costItem.costType.hasHours && costItem.quantityAdjusted))
            return true;
        }
      }
      
      return false;
    }

    // not a group row or assembly header or footer.  
    // I am not perfectly happy with this name.  This should be true for regular items and assembly mmember items
    public isNormalItem: boolean = true;

    getChildItems(): ViewRec[] {
        return this.childItems;
    }

    get hasChildItems(): boolean {
        return this.childItems !== undefined ? this.childItems.length > 0 : false;
    }

    public isAssemblyHeader: boolean = false;

    private getIsAssemblyHeader(): boolean {
      if (!this.assemblyHeaderId) 
            return false;

      return this.assemblyMemberId ? false : ! (this instanceof EstimateItemParentFooter);
    }

    get isAssemblyHeaderOrFooter(): boolean {

      return this.isAssemblyHeader || this.isAssemblyFooter;
    }

    get isAssemblyFooter(): boolean {
        if (!this.assemblyHeaderId)
            return false;

        // tslint:disable-next-line: no-use-before-declare
        return this instanceof EstimateItemParentFooter;
    }

    public isAssemblyMember: boolean = false;

    private getIsAssemblyMember(): boolean {
        if (!this.assemblyHeaderId) 
                return false;
                
        return this.assemblyMemberId ? true : false;
    }
    /* TODO: Uncomment if needed
    get assemblyMemberParent(): EstimateItem {
        if (this.parentItems === undefined || this.parentItems.length === 0)
            return undefined;

        const parent = this.parentItems.firstOrDefault(p => p.isAssemblyHeader);

        return parent;
    }*/

    // this is just for debugging
    //get formulaVariablesCommaList(): string {
    //    let text = "";
    //    if (this.formulaVariables)
    //        text = this.formulaVariables.map(v => v.name).join(",");
    //
    //    return text;
    //}
    // public get isIncomplete(): boolean {

    //     // EstimateItems can only be incomplete if they live in a Cost Library
    //     if (!(this.estimate && this.estimate.estimateItemsMustBeUnique))
    //         return false;

    //     const noItemCode = this.itemCode === undefined || this.itemCode === null || this.itemCode === "";
    //     //let noKeyWbsType = true;

    //     return noItemCode;
    //     /*
    //     if (! noItemCode) {
    //         if (this.keyWbsItem && !this.keyWbsItem.isUnassignedWbsItem)
    //             noKeyWbsType = false;
    //     }

    //     return noItemCode || noKeyWbsType;
    //     */
    // }

    get typeDisplayName(): string {
        return EstimateItem.typeDisplayName;
    }

    // get serverRoute(): string {
    //     return EstimateItem.serverRoute;
    // }
/*
    get displayCode(): string {
        //let wbsItem = this.keyWbsItem;
        let code = "";

        //if (wbsItem && wbsItem.wbsType)
        //    code += wbsItem.wbsType.wbsItemsHaveCodes ? wbsItem.code : wbsItem.name;

        //if (code.length > 0)
        //    code += ":"; // TODO: get a code separator from preferences

        code += this.itemCode;

        return code;
    }
    */
    /*
      private get keyWbsItem(): WbsItem | undefined {
          if (!this._keyWbsItem) {
              if (this.estimate) {
                  let wbsType = this.estimate.getKeyWbsType();
                  if (wbsType) {
                      let wbsItem = this.getWbsItemByWbsType(wbsType);
                      if (wbsItem)
                          this._keyWbsItem = wbsItem;
                  }
              }
          }

          return this._keyWbsItem;
      }
      */
    //resetKeyWbsItem() {
    //    this._keyWbsItem = undefined;
    //}

    // static getWbsItemsByCodeFieldName(): string {
    //     return EstimateItem.nameof("wbsItemsByCode");
    // }

    // static getCostItemsByCodeFieldName(): string {
    //     return EstimateItem.nameof("costItemsByCode");
    // }

    static composeCostItemFieldName(
        costItemOrType: CostItem | CostType | {code: string, costCategory: string | CostCategory },
        fieldName: string,
        costCenter?: {id: string, name: string}
    ): string {
        let costType: CostType | {code: string, costCategory: string | CostCategory };
        if (costItemOrType instanceof CostItem)
            costType = costItemOrType.costType;
        else
            costType = costItemOrType;

        if (costType) {
            let key = costType.code;

            if (costCenter)
                 key += "@" + costCenter.name;

            return FieldPath.makeObjectPath(EstimateItem.nameof("costItemsByCode"), key, fieldName);
        }

        return "";
    }
    /*
    static decomposeCostItemFieldName(
        fieldName: string,
        costCenter?: {id: string, name: string}
    ): string {
        let costType: CostType;

        if (costType) {
            let key = costType.code;

            if (costCenter)
                 key += "@" + costCenter.name;

            return FieldPath.makeObjectPath(EstimateItem.nameof("costItemsByCode"), key, fieldName);
        }

        return "";
    }
    */

    static composeWbsItemFieldName(wbsItemOrTypeOrCode: WbsItem | WbsType | string, fieldName?: string) {
        let name = "";
        let wbsTypeCode = "";
        if (typeof wbsItemOrTypeOrCode === "string")
            wbsTypeCode = wbsItemOrTypeOrCode;
        else {
            let wbsType = (wbsItemOrTypeOrCode["wbsType"] ? wbsItemOrTypeOrCode["wbsType"] : wbsItemOrTypeOrCode) as WbsType;

            if (wbsType) {
                wbsTypeCode = wbsType.code;
            }

            // fix up old code fields
            if ( ! wbsTypeCode.includes("#") && wbsType.wbsHierarchy) {
                wbsTypeCode = wbsType.wbsHierarchy.code + "#" + (wbsType.hierarchyLevel+1);
            }
        }

        name = EstimateItem.nameof("wbsItemsByCode") + "." + wbsTypeCode;
        if (fieldName)
          name += "." + fieldName;

        return name;
    }

    // for any assignment you make, if there is a hierarchy, this routine will also
    // assign members of the hierachy above the level of this wbsItem (but
    // will not initialize below this level).  So you really should use this to assign
    // the lowest level, but you can assign higher levels if you eventually assign lower levels
    public assignWbsItemByWbsTypeCode(wbsTypeCode: string, wbsItem: WbsItem): TrackableChangeUpdate {//{ [fieldName: string]: WbsItem } {
        /* TODO: Better handling
        if (wbsItem && wbsItem.wbsType && wbsItem.wbsType.code !== wbsTypeCode) {
            console.log("assignWbsItemByWbsTypeCode has bad input data");
        }*/
        const trackableChangeUpdate = new TrackableChangeUpdate(this.id, this.id, this.typeId, "");
        if (!wbsItem) {
            const wbsTypes = this.estimate.wbsTypes.getAll();
            const wbsType = wbsTypes.firstOrDefault(wt => wt.code === wbsTypeCode);
            if (wbsType)
                wbsItem = wbsType.unassignedWbsItem;
        }

        if (wbsItem) {
            trackableChangeUpdate.baseChangeFieldName = EstimateItem.composeWbsItemFieldName(wbsItem);
            const oldWbsItem = this.wbsItemsByCode[wbsTypeCode];
            if (oldWbsItem) {
              this.removeWbsItemByCode(oldWbsItem);//this.wbsItems.removeById(oldWbsItem.id);
            }

            if (oldWbsItem !== wbsItem) {
              trackableChangeUpdate.addFieldChange(EstimateItem.composeWbsItemFieldName(wbsItem), oldWbsItem, wbsItem);
            }

            this.updateWbsItemByCode(wbsItem);
            // this.wbsItems.add(wbsItem);
            // if (this.wbsItemsByCode[wbsTypeCode] != wbsItem)
            //   this.wbsItemsByCode[wbsTypeCode] = wbsItem;

            //console.log(wbsItem);
            // now climb the hierarchy
            while (wbsItem.parentWbsItem) {
                wbsItem = wbsItem.parentWbsItem;
                wbsTypeCode = wbsItem.wbsType.code;
                const oldWbsItem = this.wbsItemsByCode[wbsTypeCode];
                if (oldWbsItem) {
                    this.removeWbsItemByCode(oldWbsItem);//this.wbsItems.removeById(oldWbsItem.id);
                }

                if (oldWbsItem !== wbsItem) {
                  trackableChangeUpdate.addFieldChange(EstimateItem.composeWbsItemFieldName(wbsItem), oldWbsItem, wbsItem);
                }
        
                //this.wbsItems.add(wbsItem);
                //if (this.wbsItemsByCode[wbsTypeCode] != wbsItem)
                //  this.wbsItemsByCode[wbsTypeCode] = wbsItem;
                this.updateWbsItemByCode(wbsItem);
            }
        }

        //this.debugValidateWbsItems();
        return trackableChangeUpdate;
    }

    debugValidateWbsItems() {
      /*if (environment.env !== "dev")
        return;

      this.estimate.wbsTypes.forEach(wt => {
          const wbsItem = this.wbsItemsByCode[wt.code];
          //if ( ! wbsItem)
          //  alert("wbsItem of wbsType '" + wt.code + "' not set on item: " + this.description);
          //else 
          if (wbsItem.wbsType.code !== wt.code)
            alert("inconsistent wbsItem of wbsType: '" + wt.code + "' on item: " + this.description);
        });*/
    }

    getWbsItemByWbsTypeCode(wbsTypeCode: string): WbsItem {
        return this.wbsItemsByCode[wbsTypeCode];
    }

    hasWbsItemByWbsTypeCode(wbsTypeCode: string): boolean {
        const wbsItem = this.wbsItemsByCode[wbsTypeCode];

        return wbsItem !== undefined && !wbsItem.isUnassignedWbsItem;
    }

    hasWbsHier(hier: WbsHierarchy): boolean {
        const bottomType = hier.wbsTypes.last();

        const wbsItem = this.wbsItemsByCode[bottomType.code];

        return wbsItem !== undefined && !wbsItem.isUnassignedWbsItem && !!wbsItem.id;
    }

    private getHier(fieldName: string): WbsHierarchy {
        const wbsType = this.getWbsTypeFromFieldName(fieldName);
        return wbsType ? wbsType.wbsHierarchy : undefined;
    }

    getLowestWbsItemsByCodeFieldName(fieldName: string): string {
        const hier = this.getHier(fieldName);
        const wbsType = hier?.wbsTypes?.last(); // get the bottom level, which is assigned to the item
        const wbsTypeCode = wbsType?.code;

        return wbsTypeCode ? EstimateItem.nameof('wbsItemsByCode') + "." + wbsTypeCode : undefined;
    }

    getLowestWbsAssignmentFromFieldName(fieldName: string): WbsItem {
        const hier = this.getHier(fieldName);
        if (!hier || !hier.wbsTypes) 
          return undefined;
        const wbsType = hier.wbsTypes.last();
        const wbsTypeCode = wbsType.code;

        const wbs = this.wbsItemsByCode[wbsTypeCode];
        return wbs;
    }
/*
    wbsUpdate(estimateItem: EstimateItem, fieldName: string) {
      const wbsItem = estimateItem.getLowestWbsAssignmentFromFieldName(fieldName);
      if (wbsItem) {
        const wbsCode = wbsItem.wbsType.code.split('#')[0];
        if (wbsItem.isUnassignedWbsItem)
            this.itemPatches.remove('workBreakDownIds/' + wbsCode);
        else 
            this.itemPatches.add('workBreakDownIds/' + wbsCode, wbsId);
      }
      const wbsFieldNameParts = EstimateItem.getAndSplitWbsItemFieldName(fieldName);
      if (wbsFieldNameParts) {
        const wbsTypes = estimateItem.estimate.wbsTypes.getAll();
        const wbsType = wbsTypes.find((wt) => wt.code === wbsFieldNameParts[1]);
        if (wbsType && wbsType.wbsHierarchy) {
          const bottomWbsType = wbsType.wbsHierarchy.wbsTypes.last();
          if (bottomWbsType) {
            //// TO DO - Check how to get wbs id;
            this.isValueChanged = true;
            const wbss = estimateItem.estimate.wbsItems.getAll().firstOrDefault((x) => x.wbsTypeId === bottomWbsType.id);
            const wf = estimateItem.getWbsItemAndFieldName(fieldName);
            const wbsId = estimateItem.getFieldValue(wbsFieldNameParts[0] + '.' + bottomWbsType.code + '.id');
            this.itemPatches.add('workBreakDownIds/' + bottomWbsType.code.split('#')[0], wbsId);
          }
        }
      }
    }
*/
    // costItems on an estimateItem are not stored in a repository, because
    // we need to be able to use field path notation e.g "costItems.Labor.total" where "Labor" is a costType code
    /*
      public enumerateCostItems(enumerator: (ci: CostItem) => void): void {
          for (let propCostType in this.costItemsByCode) {
              let costItem = this.costItemsByCode[propCostType];
              if (costItem)
                  enumerator(costItem);
          }
      }
      */

    // wbsItemsByCode on an estimateItem are not store in a repository, because
    // we need to be able to use field path notation e.g "wbsItemsByCode.MinorSection.name" where "MinorSection" is a wbsType code
    /*
      public enumerateWbsItems(enumerator: (wi: WbsItem) => void): void {
          for (let propWbsTypeCode in this.wbsItemsByCode) {
              let wbsItem = this.wbsItemsByCode[propWbsTypeCode];
              if (wbsItem)
                  enumerator(wbsItem);
          }
      }
      */
    public ensureUnassignedWbsItems(): void {
      this.estimate.wbsTypes.forEach(wbsType => {
        if ( ! this.wbsItemsByCode[wbsType.code])
            this.wbsItemsByCode[wbsType.code] = wbsType.unassignedWbsItem;
      });
    }

    public removeUnassignedWbsItems(): void {
      this.estimate.wbsTypes.forEach(wbsType => {
        if (this.wbsItemsByCode[wbsType.code]?.isUnassignedWbsItem)
            delete this.wbsItemsByCode[wbsType.code];
      });
    }


    // wbsItemsByCode on the estimateItem are not stored in a repository, so we have this available
    // if you need all the wbsItems.  There is an enumerator function as well.
    public getWbsItemsAsArray(excludeUnassigned = false): Array<WbsItem> {
        const array: WbsItem[] = [];
        Object.keys(this.wbsItemsByCode).forEach(propNameId => {
            const wbsItem = this.wbsItemsByCode[propNameId];
            if ( ! (wbsItem.isUnassignedWbsItem && excludeUnassigned))
                array.push(wbsItem);
        });
        return array;
    }

    // public getWbsItemByWbsType(wbsType: WbsType): WbsItem | undefined {
    //     for (let propWbsType in this.wbsItemsByCode) {
    //         let wbsItem = this.wbsItemsByCode[propWbsType];
    //         if (wbsItem) {
    //             if (wbsItem.wbsTypeId == wbsType.id)
    //                 return wbsItem;
    //         }
    //     }

    //     return undefined;
    // }

    // public getDefaultDescriptionOrName(): { fieldName: string, value: string } | undefined {
    //     let dateText = new Date().toISOString();
    //     dateText = dateText.replace("T", " ");
    //     dateText = dateText.substr(0, dateText.indexOf("."));

    //     let description = "(new estimate item - " + dateText + ")"; // TODO: nomenclature
    //     return { fieldName: EstimateItem.nameof("description"), value: description };
    // }

    // Under SQL, records were given a negative pseudo-id when created on the client and then when pushed up to SQL we would
    // exclude the id in the sent data and wait for the returned actually id SQL assigned.  We did this for performance reasons mainly
    // on the costItem, which was a separate record under SQL and we could not afford to make the user wait for record creation.
    // Then when SQL returned with tha actual id, idChanged would be called to convert our pseudo-id to the actual SQL id assigned.
    // Not sure if we will need this under Mongo, assuming we can just create our own guid as the id using "guid-typescript".
    // public idChanged(idOriginal: string, idNew: string) {
    //     //let idOriginal = this.id;
    //     if (idNew != idOriginal) {
    //         if (this.estimate) {
    //             if (idOriginal)
    //                 this.estimate.estimateItems.removeById(idOriginal);
    //             const costItems = this.getCostItemsAsArray();
    //             costItems.forEach(costItem => {
    //                 if (costItem.itemId == idOriginal)
    //                     costItem.itemId = idNew;
    //             });

    //             this.id = idNew;

    //             if (idNew)
    //                 this.estimate.estimateItems.add(this);

    //         }
    //     }
    // }

    // items may or may not have uniqueness rules
    // uniqueCollisionOnFieldChange(fieldName: string, value: any): boolean {
    //     if ( ! this.estimate)
    //         return false;

    //     if (!this.estimate.estimateItemsMustBeUnique)
    //         return false;

    //     let collision = false;

    //     let isDefaultWbsItemField = false;
    //     let isItemCodeField = fieldName == EstimateItem.nameof("itemCode");
    //     let keyWbsType = this.estimate.getKeyWbsType();

    //     if (keyWbsType) {
    //         const wbsItemsDot = EstimateItem.getWbsItemsByCodeFieldName() + ".";
    //         const defaultWbsItemField = wbsItemsDot + keyWbsType.code;
    //         isDefaultWbsItemField = fieldName === defaultWbsItemField;
    //     }

    //     if (!(isItemCodeField || isDefaultWbsItemField))
    //         return false;

    //     let itemCode = this.itemCode;
    //     if (isItemCodeField) {
    //         // no change made?
    //         if (itemCode == value)
    //             return false;

    //         itemCode = value;
    //     }

    //     let wbsItem = this.getFieldValue(fieldName);
    //     if (isDefaultWbsItemField) {
    //         // no change made?
    //         if (wbsItem == value)
    //             return false;

    //         wbsItem = value;
    //     }

    //     let test = (estimateItem: EstimateItem): boolean => {
    //         if (estimateItem.id == this.id)
    //             return false;

    //         if (estimateItem.itemCode !== itemCode)
    //             return false;

    //         let wbsItemTest = estimateItem.getFieldValue(fieldName);

    //         if (wbsItem.id !== wbsItemTest.id)
    //             return false;

    //         return true;
    //     }

    //     let allEstimateItems = this.estimate.estimateItems.getAll();
    //     collision = allEstimateItems.any(test);

    //     return collision;

    // }

    //private getCostTypeFieldName(costType: CostType, costItemFieldName): string {
    //    const costItemsPropName = EstimateItem.getCostItemsFieldName();
    //    const name = costItemsPropName + "." + costType.code + "." + costItemFieldName;

    //    return name;
    //}

  public static getAndSplitWbsItemFieldName(fieldName: string): string[] | undefined {
        const wbsItemsPropName = EstimateItem.nameof("wbsItemsByCode");

        const parts = fieldName.split(".");

        if (parts.length < 2)
            return undefined;

        if (parts[0] !== wbsItemsPropName)
            return undefined;

        return parts;
    }

    static isWbsMappableFieldName(fieldName: string) {
      return EstimateItem.nameof("takeoffQuantity") || fieldName === EstimateItem.nameof("takeoffQuantityAdjusted") || fieldName === EstimateItem.nameof("takeoffUnit");
    }

    static isWbsItemFieldName(fieldName: string, lastPartOpt?: string) {
      if (fieldName && fieldName.startsWith(EstimateItem.nameof("wbsItemsByCode") + "."))
         return lastPartOpt != undefined ? fieldName.endsWith("." + lastPartOpt) : true;
      
      return false;
    }

    public static getAndSplitCostItemFieldName(fieldName: string): string[] | undefined {
        const costItemsPropName = EstimateItem.nameof("costItemsByCode");

        const parts = fieldName.split(".");

        if (parts.length < 3)
            return undefined;

        if (parts[0] !== costItemsPropName && parts[0] !== "costs")
            return undefined;

        return parts;
    }

    // NOTE: undefined return means the fieldName is not a correct path to a wbsItem
    // whereas a null "wbsItem" member means it is a ref to a wbsItem but no
    // such wbsItem exists on the estimateItem
    public getWbsItemAndFieldName(fieldName: string): WbsItemAndFieldName | undefined {
        const wbsItemsPropName = EstimateItem.nameof("wbsItemsByCode");

        const parts = fieldName.split(".");

        if (parts.length < 2)
            return undefined;

        if (parts[0] !== wbsItemsPropName)
            return undefined;

        let wbsItem: WbsItem | undefined;
        if (this.wbsItemsByCode)
            wbsItem = this.wbsItemsByCode[parts[1]];

        return new WbsItemAndFieldName(wbsItem, parts.length < 3 ? "" : parts[2]);
    }

    static isCostItemFieldName(fieldName: string, lastPartOpt?: string) {
      if (fieldName.startsWith(EstimateItem.nameof("costItemsByCode") + "."))
         return lastPartOpt != undefined ? fieldName.endsWith("." + lastPartOpt) : true;
      
      return false;
    }

    // break down a field name into the CostItem and its subfield
    public getCostItemAndFieldName(fieldName: string): CostItemAndFieldName | undefined {
        const costItemsPropName = EstimateItem.nameof("costItemsByCode");

        const parts = fieldName.split(".");

        if (parts.length < 2)
            return undefined;

        if (parts[0] !== costItemsPropName && parts[0] !== "costs")
            return undefined;

        let costItem: CostItem | undefined;
        if (this.costItemsByCode)
            costItem = this.costItemsByCode[parts[1]];

        return new CostItemAndFieldName(costItem, parts.length < 3 ? "" : parts[2]);
    }

    // break down a field name into the CostItem and CostType

    public getCostItemAndTypeFromFieldName(fieldName: string): CostItemAndCostType | undefined {
        const costItemsPropName = EstimateItem.nameof("costItemsByCode");

        const parts = fieldName.split(".");

        if (parts.length < 2)
            return undefined;

        if (parts[0] !== costItemsPropName && parts[0] !== "costs")
            return undefined;

        if (this.estimate === undefined)
            return undefined;

        const costTypeCode = parts[1];
        const costType = this.estimate.getCostTypeByCode(costTypeCode);
        let costItem: CostItem | undefined;
        //if (costType != undefined)
        costItem = this.costItemsByCode[costTypeCode] as CostItem;

        return new CostItemAndCostType(costType, costItem);
    }

    public getWbsItemAndTypeFromFieldName(fieldName: string): WbsItemAndWbsType | undefined {
      const wbsItemsPropName = EstimateItem.nameof("wbsItemsByCode");

      const parts = fieldName.split(".");

      if (parts.length < 2)
          return undefined;

      if (parts[0] !== wbsItemsPropName)
          return undefined;

      if (this.estimate === undefined)
          return undefined;

      const wbsTypeCode = parts[1];
      const wbsType = this.estimate.getWbsTypeByCode(wbsTypeCode);
      let wbsItem: WbsItem | undefined;
      //if (wbsType != undefined)
      wbsItem = this.wbsItemsByCode[wbsTypeCode];

      return new WbsItemAndWbsType(wbsType, wbsItem);
  }

  public getWbsTypeFromFieldName(fieldName: string): WbsType | undefined {
    const wbsItemsPropName = EstimateItem.nameof("wbsItemsByCode");

    const parts = fieldName.split(".");

    if (parts.length < 2)
        return undefined;

    if (parts[0] !== wbsItemsPropName)
        return undefined;

    if (this.estimate === undefined)
        return undefined;

    const wbsTypeCode = parts[1];
    const wbsType = this.estimate.getWbsTypeByCode(wbsTypeCode);
    return wbsType;
  }

  // protected getCostTypeAndFieldName(fieldName: string): CostTypeAndFieldName | undefined {
    //     const costItemsPropName = EstimateItem.getCostItemsByCodeFieldName();

    //     if (!fieldName.startsWith(costItemsPropName))
    //         return undefined;

    //     let parts = fieldName.split(".");

    //     if (parts.length < 3)
    //         return undefined;

    //     if (parts[0] != costItemsPropName)
    //         return undefined;

    //     let costType: CostType | undefined = undefined;
    //     if (this.estimate) {
    //         let costTypeCode = parts[1];
    //         costType = this.estimate.getCostTypeByCode(costTypeCode);
    //     }

    //     return new CostTypeAndFieldName(costType, parts.length < 3 ? "" : parts[2]);
    // }

    // create a costItem that will be a child of this estimateItem
    public createCostItem(costType: CostType | undefined): CostItem | undefined {
        if (costType === undefined || this.estimate === undefined)
            return undefined;

            // let isGroupRow = this.groupType != ViewRecGroupType.None;
            // tslint:disable-next-line: no-use-before-declare
        const isGroupRow = this instanceof EstimateItemGroupRow  || this instanceof EstimateItemParentHeader;
        const id = this.estimate.getNewRecordId(true);

        const costItem = new CostItem(this.estimateId, id);

        // wire up
        costItem.estimate = this.estimate;
        costItem.estimateId = this.estimate.id;

        
        if (this.isNormalItem)
            costType.costItems.add(costItem);

        costItem.costTypeId = costType.id;
        costItem.costType = costType;
        costItem.costCategory = costType.costCategory;
        
        costItem.estimateItem = this;
        costItem.itemId = this.id;

        costItem.initializeFromCostType(isGroupRow, this.takeoffQuantityAdjusted);

        this.costItemsByCode[costItem.costType.code] = costItem;

        // back in SQL twine, costItems were their own record
        //if (!isGroupRow)
        //    this.estimate.newRecordCreated(costItem);

        return costItem;
    }

    // public attachCostItem(costItem: CostItem): boolean {
    //     if (this.estimate == undefined)
    //         return false;

    //     if (costItem.costType == undefined)
    //         return false;

    //     let costType = costItem.costType;

    //     // wire up
    //     costItem.estimate = this.estimate;
    //     costItem.estimateId = this.estimate.id;

    //     costType.costItems.add(costItem);
    //     costItem.costTypeId = costType.id;

    //     costItem.estimateItem = this;
    //     costItem.itemId = this.id;

    //     if (!this.costItemsByCode)
    //         this.costItemsByCode = {};

    //     let key = costType.code;
    //     //if (costItem.costCenter)
    //     //    key += "/" + costItem.costCenter.code;

    //     this.costItemsByCode[key] = costItem;

    //     return true;
    // }

    // public attachWbsItem(wbsItem: WbsItem): boolean {
    //     if (this.estimate == undefined)
    //         return false;

    //     if (wbsItem.wbsType == undefined)
    //         return false;

    //     let wbsType = wbsItem.wbsType;

    //     // wire up
    //     //wbsItem["estimate"] = this.estimate; // TODO ugly, maybe fix
    //     wbsItem.estimate = this.estimate;
    //     wbsItem.estimateId = this.estimate.id;

    //     wbsType.wbsItems.add(wbsItem);
    //     wbsItem.wbsTypeId = wbsType.id;

    //     if (!this.wbsItemsByCode)
    //         this.wbsItemsByCode = {};

    //     let key = wbsType.code;

    //     this.wbsItemsByCode[key] = wbsItem;

    //     return true;
    // }

    static isPassFieldName(fieldName: string): boolean {
      if (fieldName && fieldName.startsWith(EstimateItem.nameof("passesByNumber") + "."))
         return true;
      
      return false;
    }

    public getPassAndKeyFromFieldName(fieldName: string): PassAndPassNumberKey {
        const passesPropName = EstimateItem.nameof("passesByNumber");

        const parts = fieldName.split(".");

        if (parts.length < 2)
            return undefined;

        if (parts[0] !== passesPropName)
            return undefined;

        const passNumberKey = parts[1];
        const pass = this.passesByNumber[passNumberKey];

        return new PassAndPassNumberKey(pass, passNumberKey);
    }

    forceTakeoffQuantityToOne(/*changeMethod: string*/): TrackableChangeUpdate {
        const trackableChangeUpdate = new TrackableChangeUpdate(this.id, this.id, this.typeId, EstimateItem.nameof("takeoffQuantity"));
        let previous = this.takeoffQuantityMultiplier;
        // force the takeoff qty to 1
        //if (true) 
        {//this.estimate != undefined) {
            if (this.takeoffQuantityMultiplier === 0 || this.takeoffQuantityMultiplier === undefined) {
                this.takeoffQuantityMultiplier = 1;
                // for the moment this is an action we do for the user but is not part of the DataAccess behaviour on the
                // server, so we have to tell the server we did this
                //this.estimate.fieldWasChanged(this, EstimateItem.nameof("takeoffQuantityMultiplier"), changeMethod);
                trackableChangeUpdate.addFieldChange(EstimateItem.nameof("takeoffQuantityMultiplier"), previous, this.takeoffQuantityMultiplier);
            }

            previous = this.takeoffQuantityAdjusted;
            this.takeoffQuantityAdjusted = 1;
            trackableChangeUpdate.addFieldChange(EstimateItem.nameof("takeoffQuantityAdjusted"), previous, this.takeoffQuantityAdjusted);

            previous = this.takeoffQuantity;
            this.takeoffQuantity = this.takeoffQuantityAdjusted / this.takeoffQuantityMultiplier;
            // for the moment this is an action we do for the user but is not part of the DataAccess behaviour on the
            // server, so we have to tell the server we did this
            trackableChangeUpdate.addFieldChange(EstimateItem.nameof("takeoffQuantity"), previous, this.takeoffQuantity);
        }

        return trackableChangeUpdate;
    }

    // most of the actions here are mirrored on the server, we are doing them here so that the client
    // is as presponsive as possible.  There are are also things done here for the user of the spreadsheet
    // that may or may not be handled on the server, so for those things we explicitly send those changes
    // to the server
    recalcOnTotalChange(fieldNameChanged: string): TrackableChangeUpdate {
        const totalUnitCostChanged = fieldNameChanged === EstimateItem.nameof("totalUnitCost");
        // tslint:disable-next-line: no-use-before-declare
        const isGroupRow = this instanceof EstimateItemGroupRow  || this instanceof EstimateItemParentHeader;
        const changeMethod = ChangeMethod.Recalculation;
        const trackableChangeUpdate = new TrackableChangeUpdate(this.id, this.id, this.typeId, fieldNameChanged);
        if (this.estimate === undefined)
            throw new Error("estimate item must be connected to an estimate");

        try {
            let defaultCostItem: CostItem | undefined;
            let costItems = this.getCostItemsAsArray();
            let takeoffQuantityAdjusted = Undefined.toValue(this.takeoffQuantityAdjusted, 0);

            // defaultCostItem: if there are no populated items, get the first one being used, even if it is not populated yet
            defaultCostItem = costItems.length ? costItems[0] : undefined;

            // work only with populated items
            costItems = costItems.filter(ci => ci.isCostItemPopulated);

            // these fields are pain in the neck because we need to distribute changes to
            // all the costItems
            const isUnitCost = totalUnitCostChanged;
            let totalsAbs = 0;
            let totalAdjusted = 0;

            // gather up the sum of totals for all the cost items
            costItems.forEach(costItem => {
                totalAdjusted = Undefined.toValue(costItem.totalAdjusted, 0);

                // find the default CostItem
                // if (costItem.costType !== undefined && costItem.costType.isDefaultType) {
                //    defaultCostItem = costItem;
                // }

                totalsAbs += Math.abs(totalAdjusted);
            });

            let grand = Undefined.toValue(isUnitCost ? this.totalUnitCost : this.total, 0);

            if (isUnitCost)
                grand *= takeoffQuantityAdjusted;

            // special case if takeoff qty is 0 and the user entered a non-zero total or totalunitprice
            if (grand !== 0 && takeoffQuantityAdjusted === 0) {

                const result = this.forceTakeoffQuantityToOne(/*changeMethod*/);

                if (result)
                    trackableChangeUpdate.combine(result);

                takeoffQuantityAdjusted = this.takeoffQuantityAdjusted;
            }

            // if we had no totals on the cost items, we put all the new total into the default item.
            if (totalsAbs === 0) {
                if (costItems.length === 0) {
                    if (!defaultCostItem) {
                        // If we did not find the default cost item on this estimateItem, we need to make one
                        defaultCostItem = this.createCostItem(this.estimate.getDefaultCostType());
                    }

                    if (defaultCostItem) {
                        costItems = [defaultCostItem];
                        EstimateItem.addCostChangesToChanges(trackableChangeUpdate, defaultCostItem);
                    }
                }

                costItems.forEach(costItem => {
                    let costItemChanges = new TrackableChangeUpdate(this.id, this.id, this.typeId, "");
                    let previous: number;
                    if (isUnitCost) {
                        previous = costItem.unitCostAdjusted;
                        const newUnitCostAdjusted = this.totalUnitCost / costItems.length;
                        if (previous !== newUnitCostAdjusted) {
                            costItem.unitCostAdjusted = newUnitCostAdjusted;
                            EstimateItem.addCostChangesToChanges(trackableChangeUpdate, costItem, new FieldChange(FieldPath.nameof<CostItem>("unitCostAdjusted"), previous, newUnitCostAdjusted));
                            costItemChanges = costItem.recalcFromParentOnFieldChange(this, CostItem.nameof("unitCostAdjusted"), changeMethod, isGroupRow);
                        }
                    } else {
                        const newTotalAdjusted = this.total / costItems.length;
                        previous = costItem.totalAdjusted;
                        if (costItem.totalAdjusted !== newTotalAdjusted) {
                            costItem.totalAdjusted = newTotalAdjusted;
                            EstimateItem.addCostChangesToChanges(trackableChangeUpdate, costItem, new FieldChange(FieldPath.nameof<CostItem>("totalAdjusted"), previous, totalAdjusted));
                            costItemChanges = costItem.recalcFromParentOnFieldChange(this, CostItem.nameof("totalAdjusted"), changeMethod, isGroupRow);
                        }
                    }

                    EstimateItem.addCostChangesToChanges(trackableChangeUpdate, costItem, costItemChanges);
                });
            } else {

                // OK, we have some costs in the the costs items, so we can do a weighted distribution
                costItems.forEach(costItem => {
                    let wasNonNumber = false;

                    totalAdjusted = costItem.totalAdjusted;
                    if (totalAdjusted === undefined) {
                        wasNonNumber = true;
                        totalAdjusted = 0;
                    }

                    const factor = totalAdjusted / totalsAbs;
                    const newTotalAdjusted = factor * grand;

                    // don't bother setting an undefined to zero here
                    if (!(newTotalAdjusted === 0 && wasNonNumber)) {
                        let costItemChanges: TrackableChangeUpdate;
                        let previous: number;

                        if (isUnitCost) {
                            const newUnitCostAdjusted = newTotalAdjusted / takeoffQuantityAdjusted;
                            if (costItem.unitCostAdjusted !== newUnitCostAdjusted) {
                                previous = costItem.unitCostAdjusted;
                                costItem.unitCostAdjusted = newUnitCostAdjusted;
                                EstimateItem.addCostChangesToChanges(trackableChangeUpdate, costItem, new FieldChange(FieldPath.nameof<CostItem>("unitCostAdjusted"), previous, costItem.unitCostAdjusted));
                                costItemChanges = costItem.recalcFromParentOnFieldChange(this, CostItem.nameof("unitCostAdjusted"), changeMethod, isGroupRow);
                            }
                        } else {
                            if (costItem.totalAdjusted !== newTotalAdjusted) {
                                previous = costItem.totalAdjusted;
                                costItem.totalAdjusted = newTotalAdjusted;
                                EstimateItem.addCostChangesToChanges(trackableChangeUpdate, costItem, new FieldChange(FieldPath.nameof<CostItem>("totalAdjusted"), previous, costItem.totalAdjusted));
                                costItemChanges = costItem.recalcFromParentOnFieldChange(this, CostItem.nameof("totalAdjusted"), changeMethod, isGroupRow);
                            }
                        }

                        EstimateItem.addCostChangesToChanges(trackableChangeUpdate, costItem, costItemChanges);
                    }
                });
            }

        } catch (error) {
            console.log("exception in recalcOnTotalChange, '" + fieldNameChanged + "' :", error);
        }

        this.grossUnitCost = this.totalUnitCost;
        this.grossTotal = this.total;

        return trackableChangeUpdate;
    }

// recalcOnTotalChangeOrig(totalUnitPriceChanged: boolean): object {
//         const changeMethod = "Recalculation"; // TODO: nomenclature
//         let changes = {};

//         if (this.estimate == undefined)
//             throw "estimate item must be connected to an estimate";

//         try {
//             let costItems = this.getCostItemsAsArray();
//             let takeoffQuantityAdjusted = Undefined.toValue(this.takeoffQuantityAdjusted, 0);

//             // these fields are pain in the neck because we need to distribute changes to
//             // all the costItems
//             const isUnitPrice = totalUnitPriceChanged;
//             let totalsAbs = 0;
//             let defaultCostItem: CostItem | undefined;
//             let total = 0;

//             // gather up the sum of totals for all the cost items
//             costItems.forEach(costItem => {
//                 total = Undefined.toValue(costItem.total, 0);

//                 // find the default CostItem
//                 if (costItem.costType != undefined && costItem.costType.isDefaultType) {
//                     defaultCostItem = costItem;
//                 }

//                 totalsAbs += Math.abs(total);
//             });

//             let grand = Undefined.toValue(isUnitPrice ? this.totalUnitCost : this.total, 0);

//             if (isUnitPrice)
//                 grand *= takeoffQuantityAdjusted;

//             // special case if takeoff qty is 0 and the user entered a non-zero total or totalunitprice
//             if (grand !== 0 && takeoffQuantityAdjusted === 0) {

//                 let result = this.forceTakeoffQuantityToOne(/*changeMethod*/);

//                 if (result)
//                     changes = { ...changes, ...result };

//                 takeoffQuantityAdjusted = this.takeoffQuantityAdjusted;
//             }

//             // if we had no totals on the cost items, we put all the new total into the default item.
//             if (totalsAbs == 0) {
//                 let defaultChange = undefined;
//                 // If we did not find the default cost item on this estimateItem, we need to make one
//                 if (defaultCostItem == undefined) {
//                     defaultCostItem = this.createCostItem(this.estimate.getDefaultCostType());
//                     defaultChange = defaultCostItem.toDto();
//                     costItems = this.getCostItemsAsArray();
//                 }

//                 if (defaultCostItem != undefined) {
//                     defaultCostItem.total = grand;
//                     defaultCostItem.totalAdjusted = grand;
//                     // for the moment this is an action we do for the user but is not part of the DataAccess behaviour on the
//                     // server, so we have to tell the server we did this
//                     //this.estimate.fieldWasChanged(defaultCostItem, CostItem.nameof("total"), changeMethod);
//                     if (defaultChange)
//                         defaultChange[CostItem.nameof("total")] = defaultCostItem.total;
//                 }

//                 if (defaultChange)
//                     EstimateItem.addCostChangesToChanges(changes, defaultCostItem, defaultChange);
//             } else {
//                 // OK, we have some costs in the the costs items, so we can do a weighted distribution
//                 costItems.forEach(costItem => {
//                     let wasNonNumber = false;

//                     total = costItem.total;
//                     if (total == undefined) {
//                         wasNonNumber = true;
//                         total = 0;
//                     }

//                     let factor = total / totalsAbs;
//                     let newTotal = factor * grand;

//                     // don't bother setting an undefined to zero here
//                     if (!(newTotal === 0 && wasNonNumber)) {
//                         if (costItem.total != newTotal) {
//                             costItem.total = newTotal;
//                             costItem.totalAdjusted = newTotal;

//                             EstimateItem.addCostChangesToChanges(changes, costItem, { total: costItem.total });
//                         }
//                     }
//                 });
//             }

//             // now fix up all the unitcosts on the costitems
//             costItems.forEach(costItem => {
//                 let unitPrice = costItem.unitCost;
//                 let total = costItem.total;
//                 let unitPriceAdjusted = costItem.unitCostAdjusted;
//                 let totalAdjusted = costItem.totalAdjusted;
//                 const wasNonNumber = !unitPrice && unitPrice !== 0;
//                 const wasNonNumberAdjusted = !unitPriceAdjusted && unitPriceAdjusted !== 0;

//                 if (takeoffQuantityAdjusted) {
//                     unitPrice = total / takeoffQuantityAdjusted;
//                     unitPriceAdjusted = totalAdjusted / takeoffQuantityAdjusted;
//                 } else {
//                     unitPrice = 0;
//                     unitPriceAdjusted = 0;
//                 }

//                 if (!(unitPrice === 0 && wasNonNumber)) {
//                     if (costItem.unitCost != unitPrice) {
//                         costItem.unitCost = unitPrice;
//                         EstimateItem.addCostChangesToChanges(changes, costItem, { unitCost: costItem.unitCost });
//                     }
//                 }
//                 if (!(unitPriceAdjusted === 0 && wasNonNumberAdjusted)) {
//                     if (costItem.unitCostAdjusted != unitPriceAdjusted) {
//                         costItem.unitCostAdjusted = unitPriceAdjusted;
//                         EstimateItem.addCostChangesToChanges(changes, costItem, { unitCostAdjusted: costItem.unitCostAdjusted });
//                     }
//                 }
//             });
//         } catch (error) {
//             alert("recalcOnTotalChange");
//             console.log("recalcOnTotalChange: " + JSON.stringify(error));
//         }

//         return changes;
//     }
/*
    public updateWbsItemsOnGrandTotalChanged(delta: number): TrackableChangeUpdate[] {
        let trackableChanges: TrackableChangeUpdate[] = [];
        let wbsItems = this.getWbsItemsAsArray();
        wbsItems.forEach(wbsItem => {
            let oldValue = Undefined.toZero(wbsItem.total);
            let newValue = oldValue + delta;

            wbsItem.total = newValue;

            const trackableChange = wbsItem.recalcOnFieldChange(FieldPath.nameof<WbsItem>("total"), oldValue, newValue) as TrackableChangeUpdate;
            trackableChanges.push(trackableChange);
        });

        return trackableChanges;
    }
*/

    public updateWbsItemsOnGrandTotalChanged(delta: number): void {
      Object.values(this.wbsItemsByCode).forEach(wbsItem => {
          const oldValue = wbsItem.total ?? 0;
          const newValue = oldValue + delta;

          wbsItem.total = newValue;
      });
  }

    static addCostChangesToChanges(changes: TrackableChangeUpdate, costItem: CostItem, costItemChanges?: TrackableChangeUpdate | FieldChange) {
        try {
            if (changes && costItem) {
                const nameofCosts = EstimateItem.nameof("costItemsByCode");
                if (!changes.toValues[nameofCosts])
                    changes.toValues[nameofCosts] = {};
                if (!changes.fromValues[nameofCosts])
                    changes.fromValues[nameofCosts] = {};

                if (!changes.toValues[nameofCosts][costItem.costType.code])
                    changes.toValues[nameofCosts][costItem.costType.code] = {};
                if (!changes.fromValues[nameofCosts][costItem.costType.code])
                    changes.fromValues[nameofCosts][costItem.costType.code] = {};

                if (costItemChanges) {
                  const costItemsChangesDestTo = changes.toValues[nameofCosts][costItem.costType.code];
                  const costItemsChangesDestFrom = changes.fromValues[nameofCosts][costItem.costType.code];
                  if(EstimateItem.isCostItemFieldName(changes.baseChangeFieldName, CostItem.nameof("conversionByUnit"))){
                    costItemsChangesDestTo[nameof<CostItem>("conversion")] = costItemsChangesDestTo[nameof<CostItem>("conversionByUnit")];
                    costItemsChangesDestFrom[nameof<CostItem>("conversion")] = costItemsChangesDestFrom[nameof<CostItem>("conversionByUnit")];
                  }
                  if(EstimateItem.isCostItemFieldName(changes.baseChangeFieldName, CostItem.nameof("conversionInverted"))){
                    costItemsChangesDestTo[nameof<CostItem>("conversion")] =  costItemsChangesDestTo[nameof<CostItem>("conversionInverted")];
                    costItemsChangesDestFrom[nameof<CostItem>("conversion")] =  costItemsChangesDestFrom[nameof<CostItem>("conversionInverted")];
                  }
                  if (costItemChanges instanceof FieldChange) {
                    costItemsChangesDestTo[costItemChanges.fieldName] = costItemChanges.toValue;
                    costItemsChangesDestFrom[costItemChanges.fieldName] = costItemChanges.fromValue;
                  } else {
                    Object.assign(costItemsChangesDestTo, costItemChanges.toValues);
                    Object.assign(costItemsChangesDestFrom, costItemChanges.fromValues);
                  }
                } else {
                  const costItemsChangesDest = changes.toValues[nameofCosts][costItem.costType.code];
                  Object.assign(costItemsChangesDest, costItem.toDto());
                }
            }
        } catch (error) {
            console.log("addCostChangesToChanges", error);
        }
    }
/*
    static addWbsChangesToChanges(changes: TrackableChangeUpdate, wbsItem: WbsItem, costItemChanges: TrackableChangeUpdate | FieldChange) {
      try {
          if (changes && wbsItem) {
              const nameofFirst = EstimateItem.nameof("wbsItemsByCode");
              if (!changes.toValues[nameofFirst])
                  changes.toValues[nameofFirst] = {};
              if (!changes.fromValues[nameofFirst])
                  changes.fromValues[nameofFirst] = {};

              if (!changes.toValues[nameofFirst][wbsItem.wbsType.code])
                  changes.toValues[nameofFirst][wbsItem.wbsType.code] = {};
              if (!changes.fromValues[nameofFirst][wbsItem.wbsType.code])
                  changes.fromValues[nameofFirst][wbsItem.wbsType.code] = {};

              if (costItemChanges) {
                const costItemsChangesDestTo = changes.toValues[nameofFirst][wbsItem.wbsType.code];
                const costItemsChangesDestFrom = changes.fromValues[nameofFirst][wbsItem.wbsType.code];
                if (costItemChanges instanceof FieldChange) {
                  costItemsChangesDestTo[costItemChanges.fieldName] = costItemChanges.toValue;
                  costItemsChangesDestFrom[costItemChanges.fieldName] = costItemChanges.fromValue;
                } else {
                  Object.assign(costItemsChangesDestTo, costItemChanges.toValues);
                  Object.assign(costItemsChangesDestFrom, costItemChanges.fromValues);
                }
              // } else {
              //   const costItemsChangesDest = changes.toValues[nameofFirst][costItem.costType.code];
              //   Object.assign(costItemsChangesDest, costItem.toDto());
              }
          }
      } catch (error) {
          console.log("addWbsChangesToChanges", error);
      }
  }
*/
    static isForceQuantityCostFieldName(fieldName: string): boolean {
        return (
            fieldName === CostItem.nameof("quantity") ||
            fieldName === CostItem.nameof("quantityAdjusted") ||
            fieldName === CostItem.nameof("total") ||
            fieldName === CostItem.nameof("totalAdjusted")
        );
    }

    public recalcOnFieldChange(fieldNameChanged: string, oldValue: any, newValue: any): TrackableChangeUpdate {
        return EstimateItem.recalcOnFieldChange(this, fieldNameChanged, oldValue, newValue);
    }

    // The change to the value of the field named by fieldNameChanged has already been applied to the record.
    public static recalcOnFieldChange(
        estimateItem: EstimateItem,
        fieldNameChanged: string,
        oldValue: any,
        newValue: any
    ): TrackableChangeUpdate {
        // tslint:disable-next-line: no-use-before-declare
        const isGroupRow = estimateItem instanceof EstimateItemGroupRow || estimateItem instanceof EstimateItemParentHeader;
        let recalcGrandTotal = true;
        const trackableChangeUpdate = new TrackableChangeUpdate(estimateItem.id, estimateItem.id, estimateItem.typeId, fieldNameChanged);
        trackableChangeUpdate.addFieldChange(fieldNameChanged, oldValue, newValue);

        if (isGroupRow) {
          let breakpoint = 0;
        } else {
          let breakpoint = 0;
        } 

        try {
            // lets see if it is a costItem field
            const cifn = estimateItem.getCostItemAndFieldName(fieldNameChanged);
            if (cifn) {
                const costItem = cifn.costItem;
                if (costItem) {
                    if (estimateItem.takeoffQuantityAdjusted === 0 && EstimateItem.isForceQuantityCostFieldName(cifn.fieldName)) {
                        const result = estimateItem.forceTakeoffQuantityToOne();
                        if (result)
                          trackableChangeUpdate.combine(result);
                    }

                    const result = costItem.recalcFromParentOnFieldChange(
                        estimateItem,
                        cifn.fieldName,
                        ChangeMethod.Recalculation,
                        isGroupRow,
                        oldValue
                    );
                    //// Adding flags in trackable change update to track unit change in construct estimate item collection
                    // if(result && EstimateItem.isCostItemFieldName(fieldNameChanged, CostItem.nameof("conversionUnit"))){
                    //     const flagOldValue = oldValue ===  ConversionUnitKey.TimePerQty ? CostItemFlags.None : CostItemFlags.showConversionInverted;
                    //     trackableChangeUpdate.addFieldChange(fieldNameChanged.replace(CostItem.nameof("conversionUnit"),CostItem.nameof("flags")), flagOldValue, costItem.flags);
                    // }

                    if (result && Object.keys(result.toValues).length > 0)
                        EstimateItem.addCostChangesToChanges(trackableChangeUpdate, costItem, result);
                }
            } else {
                // we have a non-costitem field
                const takeoffQuantity = Undefined.toValue(estimateItem.takeoffQuantity, 0);
                const takeoffQuantityAdjusted = Undefined.toValue(estimateItem.takeoffQuantityAdjusted, 0);
                const takeoffQuantityMultiplier = Undefined.toValue(estimateItem.takeoffQuantityMultiplier, 1);
                const costItems = estimateItem.getCostItemsAsArray();
                let previous: number;

                switch (fieldNameChanged) {
                    case EstimateItem.nameof("takeoffQuantity"): {
                        if (estimateItem.takeoffQuantityAdjusted !== takeoffQuantity * takeoffQuantityMultiplier) {
                            previous = estimateItem.takeoffQuantityAdjusted;
                            estimateItem.takeoffQuantityAdjusted = takeoffQuantity * takeoffQuantityMultiplier;
                            trackableChangeUpdate.addFieldChange(EstimateItem.nameof("takeoffQuantityAdjusted"), previous, estimateItem.takeoffQuantityAdjusted);
                        }

                        costItems.forEach(costItem => {
                            const result = costItem.recalcFromTakeoffQuantity(estimateItem.takeoffQuantityAdjusted, isGroupRow);
                            if (result && Object.keys(result.toValues).length > 0) {
                                EstimateItem.addCostChangesToChanges(trackableChangeUpdate, costItem, result);
                            }
                        });
                        break;
                    }

                    case EstimateItem.nameof("takeoffQuantityAdjusted"): {
                        if (takeoffQuantityMultiplier && estimateItem.takeoffQuantity !== takeoffQuantityAdjusted / takeoffQuantityMultiplier) {
                            previous = estimateItem.takeoffQuantity;
                            estimateItem.takeoffQuantity = takeoffQuantityAdjusted / takeoffQuantityMultiplier;
                            trackableChangeUpdate.addFieldChange(EstimateItem.nameof("takeoffQuantity"), previous, estimateItem.takeoffQuantity);
                        } else if (takeoffQuantityMultiplier === 0 && takeoffQuantityAdjusted !== 0) {
                            // reject the change!
                            estimateItem.takeoffQuantityAdjusted = 0;
                            //changes.to[EstimateItem.nameof("takeoffQuantityAdjusted")] = estimateItem.takeoffQuantityAdjusted;
                            return trackableChangeUpdate;
                        }

                        costItems.forEach(costItem => {
                            const result = costItem.recalcFromTakeoffQuantity(takeoffQuantityAdjusted, isGroupRow);
                            if (result && Object.keys(result.toValues).length > 0) {
                                EstimateItem.addCostChangesToChanges(trackableChangeUpdate, costItem, result);
                            }
                        });
                        break;
                    }

                    case EstimateItem.nameof("takeoffQuantityMultiplier"): {
                        if (estimateItem.takeoffQuantityAdjusted !== takeoffQuantity * takeoffQuantityMultiplier) {
                            previous = estimateItem.takeoffQuantityAdjusted;
                            estimateItem.takeoffQuantityAdjusted = takeoffQuantity * takeoffQuantityMultiplier;
                            trackableChangeUpdate.addFieldChange(EstimateItem.nameof("takeoffQuantityAdjusted"), previous, estimateItem.takeoffQuantityAdjusted);
                        }

                        costItems.forEach(costItem => {
                            const result = costItem.recalcFromTakeoffQuantity(estimateItem.takeoffQuantityAdjusted, isGroupRow);
                            if (result && Object.keys(result.toValues).length > 0) {
                                result.baseChangeFieldName = fieldNameChanged;                               
                                EstimateItem.addCostChangesToChanges(trackableChangeUpdate, costItem, result);
                            }
                        });
                        break;
                    }

                    case EstimateItem.nameof("takeoffUnit"): {
                        // if changing to the same unit type, convert unit costs based on old to new unit
                        const oldUnit = estimateItem.estimate.units.getByKey(oldValue);
                        const newUnit = estimateItem.estimate.units.getByKey(newValue);
                        
                        if (oldUnit && newUnit && oldUnit.unitTypeDisplayName === newUnit.unitTypeDisplayName) {
                            const factor = (oldUnit.convertMultiply / oldUnit.convertDivide) / (newUnit.convertMultiply / newUnit.convertDivide);
                            if (factor !== 1.0) {
                                //convert the takeoff quantity based on the new takeoff unit
                                previous = estimateItem.takeoffQuantity;
                                estimateItem.takeoffQuantity *= factor;
                                trackableChangeUpdate.addFieldChange(EstimateItem.nameof("takeoffQuantity"), previous, estimateItem.takeoffQuantity);

                                previous = estimateItem.takeoffQuantityAdjusted;
                                estimateItem.takeoffQuantityAdjusted = estimateItem.takeoffQuantity * estimateItem.takeoffQuantityMultiplier;
                                trackableChangeUpdate.addFieldChange(EstimateItem.nameof("takeoffQuantityAdjusted"), previous, estimateItem.takeoffQuantityAdjusted);

                                //convert the costs
                                costItems.forEach(costItem => {
                                    if (costItem.unitCost) {
                                        const costItemPrevious = costItem.cloneForCalculation();
                                        // calculate the unitCost and conversion
                                        // notice that the total and quantity should not change
                                        costItem.unitCost /= factor;
                                        costItem.unitCostAdjusted = costItem.calculateAdjustedCostFromBase(costItem.unitCost);
                                        if (costItem.rate !== 0) {
                                            costItem.conversionAdjusted = costItem.unitCost / costItem.rate;
                                            costItem.conversion = costItem.calculateBaseQuantityFromAdjusted(costItem.conversionAdjusted);
                                    }

                                    const ciChanges = costItemPrevious.getChanges(estimateItem.id, estimateItem.typeId, fieldNameChanged, costItem);
                                    EstimateItem.addCostChangesToChanges(trackableChangeUpdate, costItem, ciChanges);
                                }
                                });
                            }
                        }
                        break;
                    }

                    case EstimateItem.nameof("total"): {
                        // This is a complicated case
                        if (!isGroupRow) {
                            const result = estimateItem.recalcOnTotalChange(fieldNameChanged);
                            if (result)
                              trackableChangeUpdate.combine(result);
                        } else {
                            // TODO redistribution across items
                        }
                        break;
                    }

                    case EstimateItem.nameof("totalUnitCost"): {
                        if (!isGroupRow) {
                            const result = estimateItem.recalcOnTotalChange(fieldNameChanged);
                            if (result)
                              trackableChangeUpdate.combine(result);
                        } else {
                            // TODO redistribution across items
                        }
                        break;
                    }

                    case EstimateItem.nameof("formulaName"): 
                    case EstimateItem.nameof("formulaId"): {
                      let oldId = "";
                      let newId = "";
                      let oldName = "";
                      let newName = "";
                      let oldFormula: Formula;
                      let newFormula: Formula;

                      recalcGrandTotal = false;
                      
                      if (fieldNameChanged == EstimateItem.nameof("formulaId")) {
                          oldId = oldValue;
                          newId = newValue;
                          oldFormula = estimateItem.estimate.formulaRepository.getById(oldId);
                          newFormula = estimateItem.estimate.formulaRepository.getById(newId);
                          oldName = oldFormula ? (oldFormula.name ?? "") : "";
                          newName = newFormula ? (newFormula.name ?? "") : "";
                      } else {
                          oldName = oldValue ?? "";
                          newName = newValue ?? "";
                          oldFormula = estimateItem.estimate.formulaRepository.firstOrDefault(f => f.name === oldName);
                          newFormula = estimateItem.estimate.formulaRepository.firstOrDefault(f => f.name === newName);
                          oldId = oldFormula ? (oldFormula.id ?? "") : "";
                          newId = newFormula ? (newFormula.id ?? "") : "";
                      }

                      estimateItem.formula = newFormula
                      estimateItem.formulaId = newId;
                      trackableChangeUpdate.addFieldChange(EstimateItem.nameof("formulaName"), oldName, newName);
                      trackableChangeUpdate.addFieldChange(EstimateItem.nameof("formulaId"), oldId, newId);
                      break;
                    }

                    case EstimateItem.nameof("description"):
                    case EstimateItem.nameof("code"): {
                        recalcGrandTotal = false;
                        break;
                    }

                    default: {
                        // TODO add more fields
                        break;
                    }
                }
            }

            if (recalcGrandTotal) {
                const result = estimateItem.recalcGrandTotalAndUnitCost(isGroupRow);
                if (result)
                  trackableChangeUpdate.combine(result);
            }
        } catch (error) {
            console.log("recalcOnFieldChange", error);
        }

        return trackableChangeUpdate;
    }

    recalcGrandTotalAndUnitCost(isGroupRow: boolean, updateWbsItems = true): TrackableChangeUpdate {
        const trackableChangeUpdate = new TrackableChangeUpdate(this.id, this.id, this.typeId,"");
        const estimateItem = this;
        const takeoffQuantityAdjusted = estimateItem.takeoffQuantityAdjusted;
        const costItems = estimateItem.getCostItemsAsArray();

        let grossUnitCost = 0;
        let totalUnitCost = 0;
        let total = 0;
        let grossTotal = 0;
        costItems.forEach(costItem => {
            const grossTotalForCostItem = Undefined.toValue(costItem.grossTotal, 0);
            if (isGroupRow) {
                costItem.grossUnitCost = takeoffQuantityAdjusted ? (grossTotalForCostItem / takeoffQuantityAdjusted) : 0;
                grossUnitCost += costItem.grossUnitCost;
            } else {
                grossUnitCost += Undefined.toValue(costItem.grossUnitCost, 0);
            }

            grossTotal += grossTotalForCostItem;
            totalUnitCost += Undefined.toValue(costItem.unitCostAdjusted, 0);
            total += Undefined.toValue(costItem.totalAdjusted, 0);
        });

        const totalUnitCostPre = Undefined.toValue(estimateItem.totalUnitCost, 0);
        if (totalUnitCostPre !== totalUnitCost) {
            estimateItem.totalUnitCost = totalUnitCost;
            trackableChangeUpdate.addFieldChange(EstimateItem.nameof("totalUnitCost"), totalUnitCostPre, totalUnitCost);
        }

        const totalPre = Undefined.toValue(estimateItem.total, 0);
        if (totalPre !== total) {
            estimateItem.total = total;
            trackableChangeUpdate.addFieldChange(EstimateItem.nameof("total"), totalPre, total);
        }

        // our rule for item Gross UnitCost and Gross Total is to assign them to 
        // be the sum of the costItem values.  When the totals page gets around to calculating a real value, these numbers will 
        // get replaced and if the totals page skips over calculating values for a given item because they are not affected by 
        // totals page recalculation, the gross values will be correct
        if (estimateItem.grossUnitCost !== grossUnitCost) {
            estimateItem.grossUnitCost = grossUnitCost;
        }

        if (estimateItem.grossTotal !== grossTotal) {
          estimateItem.grossTotal = grossTotal;
        }

        //if (updateWbsItems && estimateItem.total !== totalPre) {
        //    estimateItem.grandTotalChanged(estimateItem.total - totalPre);
        //}

        return trackableChangeUpdate;
    }

    repairInconsistentCalculations(): void {
        let total = 0;
        let totalUnitCost = 0;
        Object.values(this.costItemsByCode).forEach(costItem => {
            total += Undefined.toZero(costItem.totalAdjusted);
            totalUnitCost += Undefined.toZero(costItem.unitCostAdjusted);
        });

        this.total = total;
        this.totalUnitCost = totalUnitCost;
    }

    // This is a list of all the fields that total on estimateItems.  It gets built the first time
    // it is needed but is then cached as a static property on the class
    get totalingFields(): string[] {

        if (this.estimate)
            return this.estimate.estimateItemTotalsFieldNames;

        return [];
    }

    // copy the fields from an EstimateItem, but also clone connected cost items
    clone(copyTo?: EstimateItem, excludeEmptyCostItems: boolean = false): EstimateItem {
        //const costItemsFieldName = EstimateItem.nameof("costItemsByCode");
        //const wbsItemsFieldName = EstimateItem.nameof("wbsItemsByCode");
        const defaultKeys = this.defaultObjectKeys();
        const copyFrom = this;

        if ( ! copyTo)
          copyTo = new EstimateItem(copyFrom.estimate, copyFrom.id);

        defaultKeys.forEach(propName => {
            const fromVal = copyFrom[propName];
            if (fromVal !== undefined)
              copyTo[propName] = fromVal;
        });

        if (copyFrom.passesByNumber) {
          copyTo.passesByNumber = {};
          const keys = Object.keys(copyFrom.passesByNumber);

          keys.forEach(passByNumberKey => {
              const pass = copyFrom.passesByNumber[passByNumberKey];
              copyTo.passesByNumber[passByNumberKey] = Pass.clone(pass);
          });
        }


        if (copyFrom.costItemsByCode) {
            copyTo.costItemsByCode = {};
            const costItemsByCodeTo = copyTo.costItemsByCode;
            const costItemsByCodeFrom = copyFrom.costItemsByCode;
            const keys = Object.keys(costItemsByCodeFrom);

            keys.forEach(costTypeCode => {
                const costItemFrom: CostItem = costItemsByCodeFrom[costTypeCode];
                if (costItemFrom && !(excludeEmptyCostItems && costItemFrom.isCostItemEmpty)) {

                    let costItemTo: CostItem = costItemsByCodeTo[costTypeCode];
                    if (costItemTo === undefined) {
                        costItemTo = copyTo.createCostItem(costItemFrom.costType);

                        costItemsByCodeTo[costTypeCode] = costItemTo;
                    }

                    if (costItemTo) {
                        costItemFrom.clone(costItemTo);
                    }
                }
            });
        }

        // part of fix MEPTW-3584

        copyTo.wbsItemsByCode = {};
        //copyTo.wbsItems.clear();
        //copyTo.workBreakDownIds = {};

        if (copyFrom.wbsItemsByCode) {
            //Due to bug 2562, commented the below line
            //this[wbsItemsFieldName] = {};

            // WbsItems are by reference, so we don't clone a copy
            Object.keys(copyFrom.wbsItemsByCode).forEach(tag => {
                const wbsItemFrom: WbsItem = copyFrom.wbsItemsByCode[tag];
                copyTo.updateWbsItemByCode(wbsItemFrom, true);
                /* search for "MEPTW-3584" to see comments elsewhere, that is why this section is commented out

                // part of fix MEPTW-3584
                // wow - party on the hierarchy to see if this wbs is unnassigned...
                let isUnassigned = false;
                const hierId = wbsItemFrom.wbsType.wbsHierarchyId;
                Object.keys(copyFrom[wbsItemsFieldName]).forEach(tag => {
                    const wbsItemCheck: WbsItem = copyFrom[wbsItemsFieldName][tag];
                    if (wbsItemCheck.wbsType.wbsHierarchyId == hierId && !wbsItemCheck.id) {
                        isUnassigned = true;
                    }
                });

                // if (! (wbsItemFrom.wbsItemFlags & WbsItemFlags.IsUnassignedWbs)) {  // this no worky
                if (! isUnassigned) { 
                    // 1.
                    //copyTo.wbsItems.add(wbsItemFrom);

                    // 2.
                    copyTo[wbsItemsFieldName][tag] = wbsItemFrom;

                    // don't deal with workBreakDownIds at all, only used with DTO, need to improve that code
                    // 3.
                    // const hier = wbsItemFrom.wbsType?.wbsHierarchy?.wbsTypes;
                    // if (hier) {
                    //     const levels = hier.length;
                    //     const bottomTypeCode = hier[levels - 1].code;
                    //     if (wbsItemFrom.wbsType.code === bottomTypeCode) {
                    //         copyTo.workBreakDownIds[bottomTypeCode] = wbsItemFrom.id;
                    //     }
                    // }
                }
                */
            });
        }
  
        copyTo.afterIdsLoaded();
        return copyTo;
    }

    private valuesDifferDefaultUndefined(oldValue: any, newValue: any, skipBool = false): boolean {
        if (oldValue != undefined && newValue != undefined)
            return oldValue != newValue;

        if (oldValue == undefined && newValue === 0 || oldValue === 0 && newValue == undefined)
            return false;
        
        if (oldValue == undefined && newValue === "" || oldValue === "" && newValue == undefined)
            return false;

        if ( ! skipBool) {
            if (oldValue == undefined && newValue === false || oldValue === false && newValue == undefined)
              return false;
        }

        return oldValue != newValue;
    }

    getCostItemForHistory(costItem: CostItem): object {
      const propNames = CostItem.defaultObjectKeys();
      const defaultCostItem = CostItem.defaultRecord();
      const objectCostItem = {};
      // let oldValue;
      // let newValue;

      propNames.forEach(propName => {
          if (propName != CostItem.nameof("id") && propName != CostItem.nameof("grossTotal") && propName != CostItem.nameof("grossUnitCost")) {
            const oldValue = defaultCostItem[propName];
            const newValue = costItem.getFieldValue(propName);
            if (oldValue != newValue)
              objectCostItem[propName] = newValue;
          }
      });

      if ( ! costItem.costCategory && costItem.costType) {
        objectCostItem[CostItem.nameof("costCategory")] = costItem.costType.costCategory;
      } 
      
      return objectCostItem;
    }

 
    getTrackableChangeUpdate(newItem: EstimateItem, changeMethod: ChangeMethod): TrackableChangeUpdate {
        const trackableChangeUpdate = new TrackableChangeUpdate(this.id, this.id, this.typeId, "");
        const defaultKeys = this.defaultObjectKeys();

        trackableChangeUpdate.changeMethod = changeMethod;

        defaultKeys.forEach(propName => {
          const oldValue = this.getFieldValue(propName);
          const newValue = newItem.getFieldValue(propName);
          if (this.valuesDifferDefaultUndefined(oldValue, newValue)) {
              if (propName != EstimateItem.nameof("id") && propName != EstimateItem.nameof("grossTotal") && propName != EstimateItem.nameof("grossUnitCost")) {
                trackableChangeUpdate.addFieldChange(propName, oldValue, newValue);
              }
          }
        });

        if (this.valuesDifferDefaultUndefined(this.formulaId, newItem.formulaId)) {
          trackableChangeUpdate.addFieldChange(EstimateItem.nameof("formulaName"), this.formulaName, newItem.formulaName);
        }

        if (this.costItemsByCode || newItem.costItemsByCode) {
            const costItemCodes = {};
            const defaultCostItem = CostItem.defaultRecord();

            Object.assign(costItemCodes, this.costItemsByCode ?? {});
            Object.assign(costItemCodes, newItem.costItemsByCode ?? {});
            
            Object.keys(costItemCodes).forEach(costTypeCode => {
                const oldCostItem = this.costItemsByCode[costTypeCode];
                const newCostItem = newItem.costItemsByCode[costTypeCode];
                if ( ! oldCostItem && newCostItem) {
                  const addedCostItem = this.getCostItemForHistory(newCostItem);
                  const path = FieldPath.makeObjectPath(EstimateItem.nameof("costItemsByCode"), costTypeCode);                  
                  FieldPath.setValueFromPropertyPath(trackableChangeUpdate.toValues, path, addedCostItem);
                } else if (oldCostItem && ! newCostItem) {
                  const deletedCostItem = this.getCostItemForHistory(oldCostItem);
                  const path = FieldPath.makeObjectPath(EstimateItem.nameof("costItemsByCode"), costTypeCode);                  
                  FieldPath.setValueFromPropertyPath(trackableChangeUpdate.fromValues, path, deletedCostItem);
                } else if (oldCostItem && newCostItem) {
  
                  const propNames = CostItem.defaultObjectKeys();
                  
                  propNames.forEach(propName => {
                      if (propName != CostItem.nameof("id") && propName != CostItem.nameof("grossTotal") && propName != CostItem.nameof("grossUnitCost")) {
                        const fieldNameCostItem = FieldPath.makeObjectPath(EstimateItem.nameof("costItemsByCode"), costTypeCode, propName);
                        const oldValue = oldCostItem ? oldCostItem.getFieldValue(propName) : defaultCostItem[propName];
                        const newValue = newCostItem ? newCostItem.getFieldValue(propName) : defaultCostItem[propName];
                        if (this.valuesDifferDefaultUndefined(oldValue, newValue)) {
                            trackableChangeUpdate.addFieldChange(fieldNameCostItem, oldValue, newValue);
                        }
                      }
                  });
                }
            });
        } 

        if (this.wbsItemsByCode || newItem.wbsItemsByCode) {
            const wbsItemCodes = {};
            Object.assign(wbsItemCodes, this.wbsItemsByCode ?? {});
            Object.assign(wbsItemCodes, newItem.wbsItemsByCode ?? {});
            
            Object.keys(wbsItemCodes).reverse().forEach(wbsTypeCode => {
                const oldWbsItem = this.wbsItemsByCode[wbsTypeCode];
                const newWbsItem = newItem.wbsItemsByCode[wbsTypeCode];
                const fieldNameWbsItem = FieldPath.makeObjectPath(EstimateItem.nameof("wbsItemsByCode"), wbsTypeCode);

                if (oldWbsItem != newWbsItem) {
                    trackableChangeUpdate.addFieldChange(fieldNameWbsItem, oldWbsItem, newWbsItem);
                }
            });
        } 

        return trackableChangeUpdate;
    }

    static getPropertyPathsFromObject(values: object): string[] {
      const fieldNames: string[] = [];

      Object.keys(values).forEach(key => {
        let value = values[key];
        if (key == EstimateItem.nameof("wbsItemsByCode"))
          FieldPath.getPropertyPathsFromObject(value, 1).forEach(fn => fieldNames.push(FieldPath.makeObjectPath(key, fn)));
        else if (key == EstimateItem.nameof("costItemsByCode")) {
          Object.keys(value).forEach(key2 => {
            const value2 = value[key2];
            if (typeof value2 === "object") {
              Object.keys(value2).forEach(key3 => {
                const value3 = value2[key3];
                if (typeof value3 !== "object" || value3 instanceof Date) {
                  fieldNames.push(FieldPath.makeObjectPath(key, key2, key3));            
                }
              });
            }
          });
        } else {
          if (typeof value !== "object" || value instanceof Date)
            fieldNames.push(key);
        }
      });

      return fieldNames;
    }

    public fieldChangeAllowed(fieldName: string, changeMethod: ChangeMethod): boolean {
        let allowed = true;

        // DVRBCB

        // if (! super.fieldChangeAllowed(fieldName))
        //     return false;

        // if (this.estimate == undefined)
        //     return false;

        const cifn = this.getCostItemAndFieldName(fieldName);
        if (cifn) {
            if (cifn.costItem)
              allowed = cifn.costItem.fieldChangeAllowed(cifn.fieldName, changeMethod);
            else {
              if (cifn.fieldName === CostItem.nameof("conversionUnit")) {
                allowed = false;  
              }
            }    
        } else {
          if (fieldName === EstimateItem.nameof("formulaName"))
            allowed = ! (this.isAssemblyMember || this.isAssemblyHeaderOrFooter);
          else if (fieldName == EstimateItem.nameof("grossTotal") || fieldName == EstimateItem.nameof("grossUnitCost")) 
            allowed = false;
          else if (fieldName == EstimateItem.nameof("createdOn") || fieldName == EstimateItem.nameof("lastModifiedOn")) 
            allowed = false;
        }

        return allowed;
    }

    // Is this the kind of field on a record that we want to always sort to the bottom because it is unassigned/empty/0?
    // An example is a typical WbsType, that has a "(none)" wbsItem.  Any EstimateItem attached to the (none) wbsItem
    // should sort to the bottom of the view
    isUnassignedField(fieldName: string): boolean {
        const wifn = this.getWbsItemAndFieldName(fieldName);

        if (wifn &&
            (!wifn.wbsItem || wifn.wbsItem.isUnassignedWbsItem) &&
            (wifn.fieldName === FieldPath.nameof<WbsItem>("name") || wifn.fieldName === FieldPath.nameof<WbsItem>("code"))) {
            return true;
        }

        return false;
    }

    public setFieldValue(fieldName: string, value: any): any {
        return EstimateItem.setFieldValueTo(this, fieldName, value);
    }

    // we need a static method that we can bind to the viewrec manager
    public static setFieldValueTo(estimateItem: EstimateItem, fieldName: string, value: any): any {
        // things work more smoothly if the record has real costItem before we set a prop on the costItem.  It would
        // work without it, but the object that was created would not be a true costItem
        const cict = estimateItem.getCostItemAndTypeFromFieldName(fieldName);
        if (cict) {
            if (!cict.costType)
                return undefined;

            if ( !cict.costItem)
                estimateItem.createCostItem(cict.costType);
        } else {
          const ppk = estimateItem.getPassAndKeyFromFieldName(fieldName);
          if (ppk && ppk.key) {
            if ( ! ppk.pass)
              estimateItem.passesByNumber[ppk.key] = new Pass();
            
            if (FieldPath.getObjectPathLength(fieldName) == 2 && value && ! (value instanceof Pass)) {
              estimateItem.passesByNumber[ppk.key] = Pass.clone(value as Pass);
            }
          }
        }

        return FieldPath.setValueFromPropertyPath(estimateItem, fieldName, value);
    }

    public getFieldValue(fieldName: string): any {
        const value = FieldPath.getValueFromPropertyPath(this, fieldName);
        return value;
    }

    public copyFieldValue(estimateItemFrom: EstimateItem, fieldName: string): any {
        return EstimateItem.copyFieldValueFromTo(this, estimateItemFrom, fieldName);
    }

    // need a static version of this for view generation handling of copying WBS values. handy for Paste cell too
    public static copyFieldValueFromTo(
        estimateItemTo: EstimateItem,
        estimateItemFrom: EstimateItem,
        fieldName: string
    ): any {
        // when copying estItems's wbsItem fields, since wbsItem's are by ref, we just copy the ref, not the field
        if (EstimateItem.isWbsItemFieldName(fieldName)) {
            const parts = fieldName.split(".", 2); // get just the 'wbsItemByCode.Division' parts of a fieldName like 'wbsItemByCode.Division.code' 
            fieldName = parts.join(".");  // join back so we reference the actual wbsItem object 
        }

        const value = FieldPath.getValueFromPropertyPath(estimateItemFrom, fieldName);
        if (typeof value === "undefined")
            return value;

        return estimateItemTo.setFieldValue(fieldName, value);
    }

    public static orderOverride(dataItem: EstimateItem, fieldName: string, dataType: DataType, value: any): number {
        let cmp = 0;
        if (EstimateItem.isWbsItemFieldName(fieldName)) {
            const wf = dataItem.getWbsItemAndFieldName(fieldName);
            if (wf && (! wf.wbsItem || wf.wbsItem.isUnassignedWbsItem))
                cmp = 1; // send unassigned items to bottom
        } else if (EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof("conversionUnit"))) {
          const cf = dataItem.getCostItemAndFieldName(fieldName);
          if (cf && ( ! cf.costItem || cf.costItem.conversionUnit == undefined))
              cmp = 1; // send unassigned items to bottom
        } else if (fieldName == EstimateItem.nameof("formulaName")) {
          if ( ! dataItem.formulaName)
              cmp = 1; // send unassigned items to bottom
        } else if (dataType == DataType.String) { 
            if ( ! value)
              cmp = 1; // send unassigned items to bottom
        }

        return cmp;
    }

    public fieldChangeRequiresRecalc(fieldName: string): boolean {

        if (fieldName === EstimateItem.nameof("description") || fieldName === EstimateItem.nameof("code"))
            return false;

        return true;
    }

    // static version of the above
    public static fieldChangeRequiresRecalc(entityTo: EstimatingEntity, fieldName: string): boolean {

        if (fieldName === EstimateItem.nameof("description") || fieldName === EstimateItem.nameof("code"))
            return false;

        return true;
    }
    /* TODO: Uncomment if needed
    public static fieldChangeAllowed(entity: EstimatingEntity, fieldName: string): boolean {

        if (entity) {
            const estimateItem = entity as EstimateItem;
            return estimateItem.fieldChangeAllowed(fieldName);
        }

        return true;
    }

    public static getFieldValue(entity: EstimatingEntity, fieldName: string): boolean {

        if (entity) {
            const estimateItem = entity as EstimateItem;
            if (estimateItem.getFieldValue)
                return estimateItem.getFieldValue(fieldName);
            else {
                // Here, entity is {}. Why?
            }
        }

        return true;
    }*/

    public static viewRowCreate(entity: EstimatingEntity, index: number, allRecs: EstimatingEntity[]): ViewRow {
        let viewRow: ViewRow;

        // tslint:disable-next-line: no-use-before-declare
        if (entity instanceof EstimateItemParentFooter) {
            viewRow = new ViewGroupEndRow();
        // tslint:disable-next-line: no-use-before-declare
        } else if (entity instanceof EstimateItemParentHeader) {
            viewRow = new ViewGroupRow();
        } else {
            viewRow = new ViewRow();
        }

        return viewRow;
      }

    // return a list of fields that this type of record has - this is mainly for view editing and also error message nomanclature
    // getTypeFieldInfos(): FieldInfo[] {
    //     // there is a cached verions of this on the estimate
    //     if (this.estimate)
    //         return this.estimate.estimateItemFieldInfos;

    //     return EstimateFieldsLoader.getDefaultTemplateFields(this.typeId);

    // }

    // // is the given field on this item in the incomplete state
    // isFieldIncomplete(fieldName: string): boolean {
    //     if (fieldName === EstimateItem.nameof("itemCode")) {
    //         if (this.isIncomplete) {
    //             if (!this.itemCode)
    //                 return true;
    //         }
    //     } //else if (this.estimate && fieldName == this.estimate.keyWbsTypeFieldName) {
    //     //    if (this.isIncomplete) {
    //     //        if (!this.keyWbsItem || this.keyWbsItem.isUnassignedWbsItem)
    //     //            return true;
    //     //    }
    //     //}

    //     return false;
    // }
    /* Uncomment if needed
    private addCostItemByCode(costItem: CostItem) {
        if (!this.costItemsByCode)
            this.costItemsByCode = {};

        costItem.estimateItem = this;
        if (costItem.costType)
            this.costItemsByCode[costItem.costType.code] = costItem;
    }

    public removeCostItemByCode(costItem: CostItem) {
        if (costItem.costType !== undefined) {
            const code = costItem.costType.code;
            if (code) {
                if (costItem.estimateItem !== undefined && costItem.estimateItem.costItemsByCode[code] !== undefined) {
                    delete costItem.estimateItem.costItemsByCode[code];
                }
            }
        }
    }*/

    updateWbsItemByCode(wbsItem: WbsItem, noUpdateTotal = false) {
        if (wbsItem && wbsItem.wbsType && wbsItem.wbsType.code) {
            const oldWbsItem = this.wbsItemsByCode[wbsItem.wbsType.code];
            if ( ! noUpdateTotal) {
              const total = this.total ?? 0;
              if (total) {
                if (oldWbsItem) {
                  oldWbsItem.total -= total;  
                }

                wbsItem.total += total;
              }
            }

            const currItem = this.wbsItemsByCode[wbsItem.wbsType.code];
            this.wbsItemsByCode[wbsItem.wbsType.code] = wbsItem;
            if (currItem != wbsItem) {
                if (currItem)
                    currItem.usedByCount--;
                
                if (wbsItem)
                    wbsItem.usedByCount++;
            }

            this.updateAlternateActivation(wbsItem);
        }
    }

    removeWbsItemByCode(wbsItem: WbsItem, noUpdateTotal = false) {
        if (wbsItem.wbsType !== undefined) {
            const code = wbsItem.wbsType.code;
            if (code && this.wbsItemsByCode && this.wbsItemsByCode[code]) {
                const current = this.wbsItemsByCode[code];

                if (current === wbsItem) {
			        this.updateWbsItemByCode(wbsItem.wbsType.unassignedWbsItem, noUpdateTotal);
                    this.updateAlternateActivation(wbsItem);
                }
            }
        }
    }

    // assignWbsItem(wbsItem: WbsItem) {
    //     if (this.estimate && wbsItem && wbsItem.wbsType) {
    //         let oldWbsItem = this.getWbsItemByWbsType(wbsItem.wbsType);
    //         let newWbsItem = this.estimate.wbsItems.getById(wbsItem.id);
    //         if (oldWbsItem && oldWbsItem.id) {
    //             //OTM const oldWbsLink: WbsLink = new WbsLink(this.estimate.id, this.id, oldWbsItem.id);
    //             //OTM if (oldWbsLink.wbsId) {
    //             //OTM     //TODO: Delete this link
    //             //OTM }
    //         }

    //         if (newWbsItem && newWbsItem.id) {
    //             //OTM const newWbsLink: WbsLink = new WbsLink(this.estimate.id, this.id, newWbsItem.id);
    //             //OTM if (newWbsLink.wbsId) {
    //             //OTM this.estimate.addItemToDbEstimate.addNewItem(newWbsLink);
    //             //}
    //         }

    //         if (oldWbsItem)
    //             this.wbsItems.removeById(oldWbsItem.id);

    //         // TODO: decide what to do on failure of above
    //         if (newWbsItem)
    //             this.wbsItems.add(newWbsItem);
    //     }
    // }

    // this is the equivalent of IsLaborItem(), IsMaterialItem(), etc, but called with cost type code arg
    // public itemIsOfCostType(costTypeOrCode: string | CostType): boolean {

    //     if (this.costItemsByCode == undefined)
    //         return false;

    //     let code = "";
    //     if (costTypeOrCode instanceof CostType) {
    //         let costType = costTypeOrCode as CostType;
    //         code = costType.code;
    //     } else if (typeof costTypeOrCode == "string") {
    //         code = costTypeOrCode;
    //     }

    //     if (code === undefined || code === "")
    //         return false;

    //     let costItem: CostItem = this.costItemsByCode[code];
    //     if (costItem == undefined || !(costItem instanceof CostItem))
    //         return false;

    //     // it is not really enough that the costItem exists, it needs to have the minimum set of fields filled in.
    //     return costItem.isCostItemFilledIn();
    // }
    public static categorizeEstimateItemFieldsForReprice(
      fields: FieldInfo[],
      costTypes: CostType[],
      wbsTypes: WbsType[],
      wbsCategoryLabel: string
  ): DisplayCategory[] {
      const displayCategories: DisplayCategory[] = [];
      let category: DisplayCategory;
      let match: string;
      let members: FieldInfo[];

      members = fields.filter(f => (Item.updateableFieldNames.indexOf(f.fieldName) >= 0));

      members = members.filter(f => !(f.fieldName === "id" || f.fieldName.endsWith("Id") || f.fieldName === EstimateItem.nameof("order")));
      
      members.sort((f1: FieldInfo, f2: FieldInfo) => f1.fieldDisplayName.compareAlphaNumeric(f2.fieldDisplayName));
      // no category name will result in a flat list with no header
          
      category = new DisplayCategory("", "", members);         

      displayCategories.push(category);

      // all the system levelwbs

      const wbsItemFieldName = EstimateItem.nameof("wbsItemsByCode");

      members = [];
      wbsTypes.forEach(wt => {
        match = FieldPath.makeObjectPath(wbsItemFieldName, wt.code);
        const wbsMember = fields.firstOrDefault((f) => f.fieldName === match);
        if (wbsMember) {
          const name = wt.wbsHierarchy.name;
          const fiHierarchy = new FieldInfo(wbsMember.fieldName, name, wbsMember.dataType);
          
          members.push(fiHierarchy);
        }
      });

      members.sort((f1: FieldInfo, f2: FieldInfo) => f1.fieldDisplayName.compareAlphaNumeric(f2.fieldDisplayName));

      category = new DisplayCategory(wbsCategoryLabel, "ticons ticons-wbs_type", members);
      displayCategories.push(category);

      // the cost type fields, one secion per type
      const costItemFieldName = EstimateItem.nameof("costItemsByCode");

      costTypes.forEach(ct => {
          let updatableFieldNames;
          if (ct.isMaterialCostType) {
              updatableFieldNames = Cost.updatableFieldNamesForMaterial;
          } else {
              updatableFieldNames = Cost.updatableFieldNames;
          }

          members = [];
          updatableFieldNames.forEach(fn => {
            match = FieldPath.makeObjectPath(costItemFieldName, ct.code, fn);
            const matchField = fields.firstOrDefault(fi => fi.fieldName === match);
            if (matchField)
              members.push(matchField);
          });
          
          members.sort((f1: FieldInfo, f2: FieldInfo) => f1.fieldDisplayName.compareAlphaNumeric(f2.fieldDisplayName));

          category = new DisplayCategory(ct.name, "ticons ticons-" + ct.iconName, members);

          displayCategories.push(category);
      });

      displayCategories.forEach(dc => {
          dc.memberNameProperty = FieldPath.nameof<FieldInfo>("fieldDisplayName");
          dc.memberKeyProperty = FieldPath.nameof<FieldInfo>("fieldName");
      });

      return displayCategories;
  }    



    // This is for field choosers
    public static categorizeEstimateItemFields(
        estimate: Estimate,
        fields: FieldInfo[],
        costTypes: { code: string; name: string; iconName: string }[],
        wbsCategoryLabel: string
    ): DisplayCategory[] {
        const environment_production = localStorage.getItem('environment_production') === "true";

        //const frequentLabel = "Frequent Fields"; // TODO: localize
        //const frequentIcon = "ticons ticons-favorite";
        const displayCategories: DisplayCategory[] = [];
        let category: DisplayCategory;
        let match: string;
        let members: FieldInfo[];

        // the item-level  fields, like takeoffQuantity, description, etc.
        members = fields.filter(
          f => FieldPath.getObjectPathLength(f.fieldName) === 1
        );

        // remove any any id fields.
        // NOTE: comment this out if you are debugging and want to insert some id fields
        if (environment_production) {
          members = members.filter(f => !(f.fieldName === "id" || f.fieldName.endsWith("Id")));
        }
        
        if ( ! (estimate && estimate.enableKeyQuantityTypes && estimate.keyQuantityTypes.length > 0))
          members = members.filter(f => f.fieldName != EstimateItem.nameof("keyQuantityType"));

        if ( ! (estimate && estimate.enableRateTables))
          members = members.filter(f => ! EstimateItem.isCostItemFieldName(f.fieldName, CostItem.nameof("code")));

        // The Takeoff order field is user-addable field in WinEst, and it is helpful for the user at times.
        // but for now I will make it a dev mode only field, since I suspect Mala will not like it
        if (environment_production) {
            const orderField = members.firstOrDefault(f => f.fieldName === EstimateItem.nameof("order"));
            if (orderField) {
                members.remove(orderField);
            }
        }

        members.sort((f1: FieldInfo, f2: FieldInfo) => f1.fieldDisplayName.compareAlphaNumeric(f2.fieldDisplayName));
        // no category name will result in a flat list with no header

        category = new DisplayCategory("", "", members);            
        displayCategories.push(category);

        // this is just a future plan
        /*
            let frequentFieldNames = ["description", "takeoffQuantity"];// TODO: get these from settings someday
            members = fields.filter(f => frequentFieldNames.indexOf(f.fieldName) >= 0);
            category = new DisplayCategory(frequentLabel, frequentIcon, members);
            displayCategories.push(category);
          */

        // all the wbs name and code fields
        match = FieldPath.makeObjectPath("wbsItemsByCode", "");
        members = fields.filter((f) => f.fieldName.startsWith(match) && (f.fieldName.endsWith('.name') || f.fieldName.endsWith('.code')));

        members.sort((f1: FieldInfo, f2: FieldInfo) => f1.fieldDisplayName.compareAlphaNumeric(f2.fieldDisplayName));

        category = new DisplayCategory(wbsCategoryLabel, "ticons ticons-wbs_type", members);
        displayCategories.push(category);

        // the cost type fields, one secion per type
        const costItemFieldName = EstimateItem.nameof("costItemsByCode");
        const costIsPopulatedFieldName = CostItem.nameof("isCostItemPopulated");

        if (costTypes) {
            costTypes.forEach(ct => {
                match = FieldPath.makeObjectPath(costItemFieldName, ct.code, "");
                members = fields.filter(f => f.fieldName.startsWith(match));

                // for now I will make costIsPopulatedFieldName a dev mode only field
                if (false) {//environment.production) {
                    const populated = members.firstOrDefault(f => f.fieldName.indexOf(costIsPopulatedFieldName) >= 0);
                    if (populated) {
                        members.remove(populated);
                    }
                }

                members.sort((f1: FieldInfo, f2: FieldInfo) => f1.fieldDisplayName.compareAlphaNumeric(f2.fieldDisplayName));

                category = new DisplayCategory(ct.name, "ticons ticons-" + ct.iconName, members);

                displayCategories.push(category);
            });
        }

        displayCategories.forEach(dc => {
            dc.memberNameProperty = FieldPath.nameof<FieldInfo>("fieldDisplayName");
            dc.memberKeyProperty = FieldPath.nameof<FieldInfo>("fieldName");
        });

        return displayCategories;
    }

}

// This is a GroupRow version of an estimateitem whereby the takeofffQty and unit are acquired from elsewhere (wbsitems, sort-specific qtys etc.)
export class EstimateItemGroupRow extends EstimateItem implements EstimatingGroupEntity {
    //_takeoffQuantity: number;
    //_takeoffUnit: string;

    level: number;
    sorts: ViewSortInfo[];
    groupType: ViewRecGroupType;

    constructor(estimateOrEstimateId: string | Estimate, id: string) {
        super(estimateOrEstimateId, id);
        this._takeoffQuantity = 0;
        this._takeoffUnit = "";
        this.isNormalItem = false;

    }

    static factory(forTotalize: boolean, params: any, template: object, viewRecGroupType?: ViewRecGroupType): EstimateItemGroupRow | ViewGroupRec {
        if (forTotalize) {
            return new TotalizeGroupRec("");
        }

        const estimate = params as Estimate;
        const rand = Math.random();

        const dataItem = new EstimateItemGroupRow(estimate, "@" + rand);
        if (template && template instanceof EstimateItem) {
            const estimateItemTemplate = template as EstimateItem;

            // copy WbsItem refs
            dataItem.wbsItemsByCode = {};
            Object.keys(estimateItemTemplate.wbsItemsByCode).forEach(key => {
                dataItem.wbsItemsByCode[key] = estimateItemTemplate.wbsItemsByCode[key];
            });
        }

        // if (viewRecGroupType === ViewRecGroupType.GrandTotal)
        //     dataItem.takeoffUnit = estimate.info.projectUnit;
            
        return dataItem;
    }


    public static addSubtractZeroTakeoffQuantity(estimate: Estimate, groupItem: EstimateItemGroupRow, estimateItem: EstimateItem, mode: AddSubtractZero): void {
        
        // don't bother if there are no keyqtytypes 
        if ( ! estimate.keyQuantityTypes?.length)
            return;

        const wbsItem = groupItem.getSortWbsItem();

        // only interested in headeers tha represent wbsItems
        if (wbsItem && wbsItem.unit && wbsItem.keyQuantityType) {
            // we will add up both takeoffQty and takeooffQtyAdjusted
            const fieldNames = [ EstimateItem.nameof("takeoffQuantity"), EstimateItem.nameof("takeoffQuantityAdjusted")];

            if (mode === AddSubtractZero.Zero) {
                fieldNames.forEach(fieldName => {
                    groupItem.setFieldValue(fieldName, 0);
                });
            } else if (estimateItem.takeoffUnit && estimateItem.keyQuantityType) {
                const sameKeyQuantityType = wbsItem.keyQuantityType === estimateItem.keyQuantityType;
                let sameUnit = wbsItem.unit === estimateItem.takeoffUnit;
                if (sameKeyQuantityType && ! sameUnit) {
                    const wbsItemUnit = estimate.units.getByKey(wbsItem.unit);
                    const estimateItemUnit = estimate.units.getByKey(estimateItem.takeoffUnit);
                    // allow for "ft" to be considered the same as "FT" or even "lnft"
                    sameUnit = UnitWithCode.areSame(wbsItemUnit, estimateItemUnit);
                }

                if (sameKeyQuantityType && sameUnit) {
                    fieldNames.forEach(fieldName => {
                        let fromValue =  estimateItem.getFieldValue(fieldName);
                        let isFromNumber = false;
                        if ( ! fromValue) {
                            fromValue = 0;
                            isFromNumber = true;
                        } else {
                            const fromType = typeof fromValue;

                            isFromNumber = (fromType === "number");

                            if ( ! isFromNumber) {
                                fromValue = 0;
                                isFromNumber = true;
                            }
                        }

                        if (isFromNumber) {
                            let toVal = groupItem.getFieldValue(fieldName);

                            if ( ! toVal || typeof (toVal) !== "number") {
                                //this.setFieldValue(toRec, fieldName, 0);
                                toVal = 0;
                            }

                            switch (mode) {
                                case AddSubtractZero.Add:
                                    toVal = toVal + fromValue;
                                    break;
                                case AddSubtractZero.Subtract:
                                    toVal = toVal - fromValue;
                                    break;
                            }

                            groupItem.setFieldValue(fieldName, toVal);
                        }
                    });
                }
            }
        }
    }


    public fieldChangeAllowed(fieldName: string, changeMethod: ChangeMethod): boolean {
        let allowed = false;

        // DVRBCB
        // if (! super.fieldChangeAllowed(fieldName))
        //     return false;

        // if (this.estimate == undefined)
        //     return false;

        let wbsItem = this.getSortWbsItem();
        if (wbsItem) {
            if (fieldName === EstimateItem.nameof("keyQuantityType"))
                allowed = true;
            else if (fieldName === EstimateItem.nameof("takeoffUnit"))
                allowed = true;
            else if (fieldName === EstimateItem.nameof("takeoffQuantity") || fieldName === EstimateItem.nameof("takeoffQuantityAdjusted"))
                allowed =  ! this.keyQuantityType;
        }


        // basic rule - cannot edit grandtotal since they aredisplayed as wijmo grid footers 
        if (allowed)
            allowed = this.groupType !== ViewRecGroupType.GrandTotal;

        return allowed;
    }

    public getSortWbsItem(): WbsItem | undefined {
        if (this.sorts && this.level < this.sorts.length) {
            const sort = this.sorts[this.level];

            const wifn = this.getWbsItemAndFieldName(sort.fieldName);

            // TODO: sort-specific qty
            if (wifn)
                return wifn.wbsItem;
        }

        return undefined;
    }

    get takeoffQuantity(): number {
      return this.getTakeoffQuantityOrAdjusted(false);
  }

  set takeoffQuantity(value: number) {
      this.setTakeoffQuantityOrAdjusted(value, false);
  }

  get takeoffQuantityAdjusted(): number {
      return this.getTakeoffQuantityOrAdjusted(true);
  }

  set takeoffQuantityAdjusted(value: number) {
      this.setTakeoffQuantityOrAdjusted(value, true);
  }


  getTakeoffQuantityOrAdjusted(adjusted: boolean): number {
      let quantity = adjusted ? this._takeoffQuantityAdjusted : this._takeoffQuantity;

      if (this.groupType === ViewRecGroupType.GrandTotal) {
          if (this.estimate && this.estimate.info)
              quantity = this.estimate.info.projectSize;
      } else if (this.groupType === ViewRecGroupType.HeadTotal || this.groupType === ViewRecGroupType.TailTotal) {
          const wbsItem = this.getSortWbsItem();

          // TODO: sort-specific qty
          if (wbsItem && ! wbsItem.keyQuantityType) {
              quantity = wbsItem.quantity;
          }
      }

      return quantity;
  }

  setTakeoffQuantityOrAdjusted(value: number, adjusted: boolean) {
      if (this.groupType === ViewRecGroupType.HeadTotal || this.groupType === ViewRecGroupType.TailTotal) {
          const wbsItem = this.getSortWbsItem();

          // TODO: sort-specific qty
          if (wbsItem && ! wbsItem.keyQuantityType) {
              wbsItem.quantity = value;
          }
      }

      if (adjusted)
          this._takeoffQuantityAdjusted = value;
      else
          this._takeoffQuantity = value;
    }

    
    get takeoffQuantityMultiplier(): number {
        const qty = this.getTakeoffQuantityOrAdjusted(false);
        const qtyAdjusted = this.getTakeoffQuantityOrAdjusted(true);
        if (qtyAdjusted && qtyAdjusted === qty)
            return 1;
        
        return qty ? qtyAdjusted / qty : 0;
    }

    set takeoffQuantityMultiplier(value: number) {
        // TODO do we allow this?
        // Nowehere to store it, so no.
    }

    get takeoffUnit(): string {
        let unit = this._takeoffUnit;

        if (this.groupType === ViewRecGroupType.GrandTotal) {
            if (this.estimate && this.estimate.info)
                unit = this.estimate.info.projectUnit;
        } else if (this.groupType === ViewRecGroupType.HeadTotal || this.groupType === ViewRecGroupType.TailTotal) {
            const wbsItem = this.getSortWbsItem();

            // TODO: sort-specific qty
            if (wbsItem) {
                unit = wbsItem.unit;
            }
        }

        return unit;
    }

    set takeoffUnit(value: string) {
        if (this.groupType === ViewRecGroupType.HeadTotal || this.groupType === ViewRecGroupType.TailTotal) {
            const wbsItem = this.getSortWbsItem();

            // TODO: sort-specific qty
            if (wbsItem) {
                wbsItem.unit = value;
            }
        }

        this._takeoffUnit = value;
    }

    get keyQuantityType(): string {
      let keyQuantityType = this._keyQuantityType;

      if (this.groupType === ViewRecGroupType.HeadTotal || this.groupType === ViewRecGroupType.TailTotal) {
          const wbsItem = this.getSortWbsItem();

          if (wbsItem) {
            keyQuantityType = wbsItem.keyQuantityType;
          }
      }

      return keyQuantityType;
    }

    set keyQuantityType(value: string) {
      if (this.groupType === ViewRecGroupType.HeadTotal || this.groupType === ViewRecGroupType.TailTotal) {
          const wbsItem = this.getSortWbsItem();

          if (wbsItem) {
            wbsItem.keyQuantityType = value;
          }
      }

      this._keyQuantityType = value;
    }

    totalsComplete(): void {
        EstimateItemGroupRow.totalsComplete(this);
    }

    static totalsComplete(estimateItemGroupRow: EstimateItemGroupRow): void {
        estimateItemGroupRow.recalcOnFieldChange(EstimateItem.nameof("takeoffQuantity"), undefined, undefined);
    }

    getFieldValue(fieldName: string): any {
        const viewSortInfo = this.sorts as ViewSortInfo[];

        fieldName = GroupOverrideUtils.getOverrideFieldName(this, fieldName, viewSortInfo);

        const cifn = this.getCostItemAndFieldName(fieldName);
        if (cifn) {
            const costItem = cifn.costItem;
            if (costItem) {
                switch (cifn.fieldName) {
                    // we explicitly don't calculate or show this to users since it is a confusing value if we had calculated it
                    case CostItem.nameof("rateAdjusted"):
                    case CostItem.nameof("rate"): {
                      return undefined;
                    }                    

                    // quantityAdjustment is simple to back calculate and I think its is comprehensable.  It is just the hoursAdjusted/hours.  
                    // So we are backcalculating it in costItem.recalcFromTakeoffQuantity.  If we decide at some point that this value
                    // is confusing to the user, then change this to "return undefined".
                    case CostItem.nameof("quantityAdjustment"): {
                      break;
                    }

                    case CostItem.nameof("conversionUnit"):  {
                      if ( ! this.hasTakeoffQuantity)
                          return undefined;
                      
                      break;
                      }
  
                    case CostItem.nameof("isCostItemPopulated"): {
                      return undefined; 
                    }

                  default: {
                        // TODO
                        break;
                    }
                }
            }
        }

        if (fieldName === EstimateItem.nameof("isTaxable"))
            return undefined;

        const value = FieldPath.getValueFromPropertyPath(this, fieldName);

        return value;
    }
}

// This is a GroupRow version of an estimateitem whereby the takeofffQty and unit are acquired from elsewhere (wbsitems, sort-specific qtys etc.)
export class EstimateItemParentHeader extends EstimateItem implements EstimatingGroupEntity {
    //_takeoffQuantity: number;
    //_takeoffUnit: string;

    level: number;
    sorts: ViewSortInfo[];
    groupType: ViewRecGroupType = ViewRecGroupType.ParentHeader;

    estimateItemParentFooter: EstimateItemParentFooter;

    constructor(estimateOrEstimateId: string | Estimate, id: string) {
        super(estimateOrEstimateId, id);
        this._takeoffQuantity = 0;
        this._takeoffUnit = "";
        this.isNormalItem = false;
    }
    /* Uncomment if needed
    static factory(params: any, template: object): EstimateItemParentHeader {
        const estimate = params as Estimate;
        const dataItem = new EstimateItemParentHeader(estimate, "");
        if (template && template instanceof EstimateItem) {
            const estimateItemTemplate = template as EstimateItem;

        }
        return dataItem;
    }*/

    public fieldChangeAllowed(fieldName: string, changeMethod: ChangeMethod): boolean {
        let allowed = false;

        // MAYBE
        if (! super.fieldChangeAllowed(fieldName, changeMethod))
             return false;

        const cifn = this.getCostItemAndFieldName(fieldName);
        if (cifn) {
            if (cifn.costItem) {
                if (cifn.fieldName === CostItem.nameof("conversionUnit")) {
                    if (this.isNormalItem)
                        allowed = cifn.costItem.fieldChangeAllowed(cifn.fieldName, changeMethod);
                    else if (this.isAssemblyHeader) {
                        if ( ! this.estimate?.assemblyHeadersHaveProdUnit)
                          allowed = false;
                        else 
                          allowed = cifn.costItem.fieldChangeAllowed(cifn.fieldName, changeMethod);
                    }
                }
            } else {
                if (cifn.fieldName === CostItem.nameof("conversionUnit")) {
                    allowed = false;
                }              
            }
        } else {
            // item fields
            if (fieldName === EstimateItem.nameof("takeoffQuantity") || fieldName === EstimateItem.nameof("takeoffQuantityAdjusted") || fieldName === EstimateItem.nameof("takeoffQuantityMultiplier")) {
                // TODO - pref to disable edits to takeoff qty
                allowed = true;
            } else if (fieldName === EstimateItem.nameof("takeoffUnit")) {
                allowed = true;
            } else if (fieldName === EstimateItem.nameof("code")) {
                allowed = true;
            } else if (fieldName.startsWith(EstimateItem.nameof("wbsItemsByCode"))) {
                allowed = true;
            } else if (fieldName === EstimateItem.nameof("description")) {
                allowed = true;
            } else if (fieldName.startsWith(EstimateItem.nameof("wbsItemsByCode") + ".")) {
                allowed = true;
            } else {
                // TODO: allow more fields
            }
        }

        return allowed;
    }

    // get takeoffQuantityAdjusted(): number {
    //     return this.takeoffQuantityAdjusted;
    // }

    // set takeoffQuantityAdjusted(value: number) {
    //     this.takeoffQuantityAdjusted = value;
    // }

    // get takeoffQuantityMultiplier(): number {
    //     return this.takeoffQuantityMultiplier;
    // }

    // set takeoffQuantityMultiplier(value: number) {
    //   this.takeoffQuantityMultiplier = value;
    // }

    // get takeoffUnit(): string {
    //     return this._takeoffUnit;
    // }

    // set takeoffUnit(value: string) {
    //     this._takeoffUnit = value;
    // }

    totalsComplete(): void {
        EstimateItemParentHeader.totalsComplete(this);
    }

    static totalsComplete(estimateItemParentHeader: EstimateItemParentHeader): void {
        estimateItemParentHeader.recalcOnFieldChange(EstimateItem.nameof("takeoffQuantity"), undefined, undefined);
    }

    getFieldValue(fieldName: string): any {
        const cifn = this.getCostItemAndFieldName(fieldName);
        if (cifn) {
            const costItem = cifn.costItem;
            if (costItem) {
                switch (cifn.fieldName) { 
                    // quantityAdjustment is simple to back calculate and I think its is comprehensable.  It is just the hoursAdjusted/hours.  
                    // So we are backcalculating it in costItem.recalcFromTakeoffQuantity.  If we decide at some point that this value
                    // is confusing to the user, then change this to "return undefined".
                    case CostItem.nameof("quantityAdjustment"): 
                      break;

                    // these fields could be back-calculated, but the numbers so generated are more likelyto be confusing to the user
                    case CostItem.nameof("rateAdjusted"): 
                    case CostItem.nameof("rate"): {
                      return undefined; 
                    }

                    case CostItem.nameof("conversionUnit"):  {
                      if (this.estimate.assemblyHeadersHaveProdUnit)
                        break;
                      
                      return undefined;
                    }

                    case CostItem.nameof("isCostItemPopulated"): {
                        return undefined; 
                    }

                    default: {
                        // TODO
                        break;
                    }
                }
            }
        }

        if (fieldName === EstimateItem.nameof("isTaxable"))
            return undefined;

        const value = FieldPath.getValueFromPropertyPath(this, fieldName);

        return value;
    }

    clone(copyTo?: EstimateItemParentHeader, excludeEmptyCostItems: boolean = false): EstimateItemParentHeader {
      const copyFrom = this;
      const ei = new EstimateItem(copyFrom.estimate, copyFrom.id);
      Object.assign(ei, this);
      if ( ! copyTo)
        copyTo = new EstimateItemParentHeader(copyFrom.estimate, copyFrom.id);

        ei.clone(copyTo);
        this.afterIdsLoaded();
        return copyTo;
    }
}
  
// This is a GroupRow version of an estimateitem whereby the takeofffQty and unit are acquired from elsewhere (wbsitems, sort-specific qtys etc.)
export class EstimateItemParentFooter extends EstimateItem implements EstimatingGroupEntity {
    //_takeoffQuantity: number;
    //_takeoffUnit: string;

    level: number;
    sorts: ViewSortInfo[];
    groupType: ViewRecGroupType = ViewRecGroupType.ParentFooter;

    constructor(estimateOrEstimateId: string | Estimate, id: string) {
        super(estimateOrEstimateId, id);
        this.isNormalItem = false;
    }

    estimateItemParentHeader: EstimateItemParentHeader;

    /* Uncomment if needed
    static factory(params: any, template: object): EstimateItemParentFooter {
        const estimate = params as Estimate;
        const dataItem = new EstimateItemParentFooter(estimate, "");
        if (template && template instanceof EstimateItem) {
            const estimateItemTemplate = template as EstimateItem;
        }
        return dataItem;
    }*/

    public fieldChangeAllowed(fieldName: string, changeMethod: ChangeMethod): boolean {
        const allowed = false;

        return allowed;
    }

    // getFieldValue(fieldName: string): any {
    //   if (fieldName.endsWith("Id") || fieldName == EstimateItem.nameof("description") || fieldName == EstimateItem.nameof("order"))
    //     return this[fieldName];

    //   return undefined;
    // }

    get takeoffQuantity(): number {
        return undefined;
    }

    set takeoffQuantity(value: number) {
        // not settable
    }

    get takeoffQuantityAdjusted(): number {
      return undefined;
    }

    set takeoffQuantityAdjusted(value: number) {
        // not settable
    }

    get takeoffQuantityMultiplier(): number {
        return undefined;
    }

    set takeoffQuantityMultiplier(value: number) {
        // not settable
    }

    get takeoffUnit(): string {
        return "";
    }

    set takeoffUnit(value: string) {
        // not settable
    }

    clone(copyTo?: EstimateItemParentFooter, excludeEmptyCostItems: boolean = false): EstimateItemParentFooter {
        const copyFrom = this;
        const ei = new EstimateItem(copyFrom.estimate, copyFrom.id);
        Object.assign(ei, this);
        if ( ! copyTo)
            copyTo = new EstimateItemParentFooter(copyFrom.estimate, copyFrom.id);
  
        ei.clone(copyTo);
        this.afterIdsLoaded();
        return copyTo;
    }
}

class TotalizeGroupRec implements ViewGroupRec, FieldValueRec {
    constructor(public id: string) { }

    level: number;
    groupType: ViewRecGroupType;
    sorts: ViewSortInfo[]; // can be used by the record to display group rows the way it wants

    getFieldValue(fieldName: string): number {
        return this[fieldName];
    }

    setFieldValue(fieldName: string, value: number): number {
        this[fieldName] = value;

        return value;
    }

    /* TODO: Uncomment if needed
    static factory(totalize: boolean, params: any, template: object): TotalizeGroupRec {
      const dataItem = new TotalizeGroupRec("");

      return dataItem;
    }*/
}