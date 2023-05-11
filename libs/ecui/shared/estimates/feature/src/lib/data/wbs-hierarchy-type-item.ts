import { EstimatingEntity } from './TwineRec'
import { Estimate } from './Estimate'
import { ChangeMethod, DisplayCategory, FieldInfo, FieldValueRec, FlagField, Undefined } from "@hcworkspace/ecui/utils-common";
import { TrackableChangeUpdate, ViewRecParent } from '@hcworkspace/ecui/ui-common'
import { TypeId } from './TypeId'
import { WbsTypeClients } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { FieldPath } from "@hcworkspace/ecui/utils-common";
import { EstimateItem } from './EstimateItem'
import { WbsTypeFlags } from './WbsTypeFlags';
import { RepositoryById } from '@hcworkspace/ecui/utils-common';
//import { environment } from "apps/ecui/src/environments/environment";
import { WbsItemFlags } from "./WbsItemFlags";
import { WbsEstimateIntersectDto } from "libs/ecui/shared/work-breakdown-structures/data-access/src/lib/models/dto/wbs-estimate-intersect";

// tslint:disable:member-ordering
// tslint:disable: no-inferrable-types
  
export class WbsHierarchyBase extends EstimatingEntity {
    // id is now is part of base class EstimatingEntity
    //id: number; //primary key

    name: string;
    code: string;
    wbsTypeClient: WbsTypeClients;
    clientId: string;
    isOnline: boolean;
}

export class WbsHierarchy extends WbsHierarchyBase implements FieldValueRec, ViewRecParent {
    static typeId = TypeId.WbsHierarchy;
    static nameof = (name: keyof WbsHierarchy) => name;
    // TODO: Remove?
    static typeDisplayName = "Wbs Hierarchy";  // nomenclature (from ProjectSight?)

    // Hope this can go away
    //public rootWorkBreakDownTypeId: string;

    public wbsTypes: WbsType[];

    constructor(estimateOrEstimateId: string | Estimate, id: string, name?: string, code?: string, wbsTypes?: WbsType[]) {
        super(estimateOrEstimateId, WbsType.typeId, id);

        this.name = name || "";
        this.code = code ? code : name.toIdentifier();

        this.wbsTypes = wbsTypes ?? [];
        this.initialize();
    }

    private initialize() {
        let parent: WbsType;
        this.wbsTypes.forEach(wt => {
            wt.wbsHierarchy = this;
            wt.parentWbsType = parent;
            wt.parentWbsTypeId = parent ? parent.id : "";

            parent = wt;
        });
    }

    private static defaultWbsHierarchy: WbsHierarchy;
    private static defaultWbsHierarchyObject: object;

    // We maintain a default record has all basic fields (number, boolean, string, Date) assigned with a default value and
    // also a record that contains only the basic fields (be they properties or actual field)).
    // In C#, properties of a class are enumerable, but not so in Typescript/Javascript.
    // So defaultObjectKeys() uses the defaultObhect to get a list of field names.
    private static setUpDefaults() {
        const defaultEstimatingEntity = EstimatingEntity.defaultRecord();
        const defaultRec = { ...defaultEstimatingEntity } as WbsHierarchy;
        const defaultObject = {};
        Object.assign(defaultObject, EstimatingEntity.defaultObject());

        Object.setPrototypeOf(defaultRec, WbsHierarchy.prototype);

        defaultObject[FieldPath.nameof<WbsHierarchy>("id")] = "";
        defaultObject[FieldPath.nameof<WbsHierarchy>("estimateId")] = "";

        defaultObject[FieldPath.nameof<WbsHierarchy>("order")] = 0;

        defaultObject[FieldPath.nameof<WbsHierarchy>("name")] = "";
        defaultObject[FieldPath.nameof<WbsHierarchy>("code")] = "";
        defaultObject[FieldPath.nameof<WbsHierarchy>("wbsTypeClient")] = 0;
        defaultObject[FieldPath.nameof<WbsHierarchy>("clientId")] = "";
        defaultObject[FieldPath.nameof<WbsHierarchy>("isOnline")] = false;

        Object.assign(defaultRec, defaultObject);
        WbsHierarchy.defaultWbsHierarchy = defaultRec;
        WbsHierarchy.defaultWbsHierarchyObject = defaultObject;
    }

    static defaultRecord(): WbsHierarchy {
        if (WbsHierarchy.defaultWbsHierarchy === undefined)
            WbsHierarchy.setUpDefaults();

        return WbsHierarchy.defaultWbsHierarchy;
    }

    static defaultObject(): object {
        if (WbsHierarchy.defaultWbsHierarchyObject === undefined)
            WbsHierarchy.setUpDefaults();

        return WbsHierarchy.defaultWbsHierarchyObject;
    }

    static defaultObjectKeys(): string[] {
        if (WbsHierarchy.defaultWbsHierarchyObject === undefined)
            WbsHierarchy.setUpDefaults();

        return Object.keys(WbsHierarchy.defaultObject());
    }

    defaultObjectKeys(): string[] {
        return WbsHierarchy.defaultObjectKeys();
    }

    toDto(sparse: boolean = false): object {
        const dto: any = {};
        const defaultWbsHierarchy = WbsHierarchy.defaultRecord();
        this.defaultObjectKeys().forEach(key => {
            if (this[key] !== undefined)
                dto[key] = this[key];
            else if (!sparse)
                dto[key] = defaultWbsHierarchy[key];
        });

        return dto;
    }

    fromDto(dto: object, sparse: boolean = false): void {
        const defaultWbsHierarchy = WbsHierarchy.defaultRecord();
        const defaultWbsHierarchyKeys = this.defaultObjectKeys();

        defaultWbsHierarchyKeys.forEach(key => {
            if (dto[key] != undefined)
                this[key] = dto[key];
            else if (!sparse)
                this[key] = defaultWbsHierarchy[key];
        });
    }


    public getAllChildren(typeId: string): WbsType[] {
        return typeId === TypeId.WbsType ? this.wbsTypes : [];
    }

    get typeDisplayName(): string {
        return WbsHierarchy.typeDisplayName;
    }

    public getFieldValue(fieldName: string): any {
        //if (this.groupType == ViewRecGroupType.GrandTotal) {
        //    return undefined;
        //}

        const value = FieldPath.getValueFromPropertyPath(this, fieldName);
        return value;
    }

    public recalcOnFieldChange(fieldNameChanged: string, oldValue: any, newValue: any): TrackableChangeUpdate {
      const trackableChangeUpdate = new TrackableChangeUpdate(this.id, this.typeId, fieldNameChanged, oldValue, newValue);
          
      return trackableChangeUpdate;
    }

    isMyIdOrTypeId(id: string): boolean {
        return this.id == id || this.wbsTypes.firstOrDefault(wt => wt.id == id) != undefined;
    }
}

export class WbsTypeBase extends EstimatingEntity {
  // id is now is part of base class EstimatingEntity
  //id: number; //primary key

  name: string;
  code: string;
  wbsTypeFlags: WbsTypeFlags;
  unassignedWbsItemName: string;
  wbsTypeClient: WbsTypeClients;
  clientId: string;
  isOnline: boolean;
  parentWbsTypeId: string; // if this is a hierachical WBS
  wbsHierarchyId: string;

  get title(): string {
      return `${this.code || ''} ${this.name || ''}`.trim();
  }
}

export class WbsType extends WbsTypeBase implements FieldValueRec, ViewRecParent {
  static typeId = TypeId.WbsType;
  static nameof = (name: keyof WbsType) => name;
  static typeDisplayName = "Wbs Type";  // nomenclature

  //private _wbsItemFields: FieldInfo[] | undefined;
  private _unassignedWbsItem: WbsItem | undefined;
  public wbsItems: RepositoryById<WbsItem>;
  public wbsHierarchy: WbsHierarchy;

  parentWbsType: WbsType | undefined;     // if this is a hierachical WBS

  constructor(estimateOrEstimateId: string | Estimate, id: string, name: string, code: string, wbsTypeFlags?: number, parentWbsTypeOrWbsTypeId?: string | WbsType) {
      super(estimateOrEstimateId, WbsType.typeId, id);

      if (typeof parentWbsTypeOrWbsTypeId === "string")
          this.parentWbsTypeId = parentWbsTypeOrWbsTypeId as string;
      else if (parentWbsTypeOrWbsTypeId instanceof WbsType) {
          this.parentWbsType = parentWbsTypeOrWbsTypeId as WbsType;
          this.parentWbsTypeId = this.parentWbsType.id;
      }

      this.name = name || "";
      this.code = code ? code : name.toIdentifier();
      this.wbsTypeFlags = wbsTypeFlags;

      this.initialize();
  }

  public static defaultFieldDisplayName(wbsHierachyName: string, fieldName: string): string {
    return wbsHierachyName + ": " + fieldName;
  }

  get isLowestLevel(): boolean {
    return this.wbsHierarchy?.wbsTypes.last() == this;
  }
  
  private initialize() {
      this.wbsItems = new RepositoryById<WbsItem>(wi => this.addWbsItem(this, wi), undefined);

      //if (this.unassignedWbsItemName == undefined)
      //    this.unassignedWbsItemName = "(unassigned)"; // TODO: we expect this will actually be coming from the Db or TODO: LOC

      // We have decided to just show a blank name for an unassigned wbs item
      this.unassignedWbsItemName = "";

      //this._wbsItemFields = undefined;
      this._unassignedWbsItem = undefined;
      //if (this.order == 0)
      //    this.order = this.id;
  }

  private static defaultWbsType: WbsType;
  private static defaultWbsTypeObject: object;

  // We maintain a default record has all basic fields (number, boolean, string, Date) assigned with a default value and
  // also a record that contains only the basic fields (be they properties or actual field)).
  // In C#, properties of a class are enumerable, but not so in Typescript/Javascript.
  // So defaultObjectKeys() uses the defaultObhect to get a list of field names.
  private static setUpWbsTypeDefaults() {
      const defaultEstimatingEntity = EstimatingEntity.defaultRecord();
      const defaultRec = { ...defaultEstimatingEntity } as WbsType;      
      const defaultObject = {};
      Object.assign(defaultObject, EstimatingEntity.defaultObject());

      Object.setPrototypeOf(defaultRec, WbsType.prototype);

      defaultObject[FieldPath.nameof<WbsType>("id")] = "";
      defaultObject[FieldPath.nameof<WbsType>("estimateId")] = "";

      defaultObject[FieldPath.nameof<WbsType>("order")] = 0;

      defaultObject[FieldPath.nameof<WbsType>("name")] = "";
      defaultObject[FieldPath.nameof<WbsType>("code")] = "";
      defaultObject[FieldPath.nameof<WbsType>("wbsTypeFlags")] = 0;
      defaultObject[FieldPath.nameof<WbsType>("parentWbsTypeId")] = "";
      defaultObject[FieldPath.nameof<WbsType>("unassignedWbsItemName")] = "";
      defaultObject[FieldPath.nameof<WbsType>("wbsTypeClient")] = 0;
      defaultObject[FieldPath.nameof<WbsType>("clientId")] = "";
      defaultObject[FieldPath.nameof<WbsType>("isOnline")] = false;

      Object.assign(defaultRec, defaultObject);
      WbsType.defaultWbsType = defaultRec;
      WbsType.defaultWbsTypeObject = defaultObject;
  }

  // Mainly for UT
  static resetDefaults() {
      WbsType.defaultWbsType = undefined;
      WbsType.defaultWbsTypeObject = undefined;
  }

  static defaultRecord(): WbsType {
      if (WbsType.defaultWbsType === undefined)
          WbsType.setUpWbsTypeDefaults();

      return WbsType.defaultWbsType;
  }

  static defaultObject(): object {
      if (WbsType.defaultWbsTypeObject === undefined)
          WbsType.setUpWbsTypeDefaults();

      return WbsType.defaultWbsTypeObject;
  }

  static defaultObjectKeys(): string[] {
      if (WbsType.defaultWbsTypeObject === undefined)
          WbsType.setUpWbsTypeDefaults();

      return Object.keys(WbsType.defaultObject());
  }

  defaultObjectKeys(): string[] {
      return WbsType.defaultObjectKeys();
  }

  toDto(sparse: boolean = false): object {
      const dto: any = {};
      const defaultWbsType = WbsType.defaultRecord();
      const defaultWbsTypeKeys = this.defaultObjectKeys();

      defaultWbsTypeKeys.forEach(key => {
          if (this[key] !== undefined)
              dto[key] = this[key];
          else if (!sparse)
              dto[key] = defaultWbsType[key];
      });

      return dto;
  }

  fromDto(dto: object, sparse: boolean = false): void {
      const defaultWbsType = WbsType.defaultRecord();
      const defaultWbsTypeKeys = this.defaultObjectKeys();

      defaultWbsTypeKeys.forEach(key => {
          if (dto[key] != undefined)
              this[key] = dto[key];
          else if (!sparse)
              this[key] = defaultWbsType[key];
      });
  }

  get hierarchyLevel(): number {
    let level = -1;
    if (this.wbsHierarchy && this.wbsHierarchy.wbsTypes) {
      level = this.wbsHierarchy.wbsTypes.indexOf(this);
    }

    return level < 0 ? 0 : level;
  }

  public getAllChildren(typeId: string): WbsItem[] {
      return typeId === TypeId.WbsItem ? this.wbsItems.getAll() : [];
  }

  // this is just to paper over some differences between cost library WbsType and estimate WbsType
  public get wbses(): WbsItem[] {
      return this.wbsItems.getAll();
  }

  get typeDisplayName(): string {
      return WbsType.typeDisplayName;
  }

  // get serverRoute(): string {
  //     return WbsType.serverRoute;
  // }

  get isKeyType(): boolean {
      return FlagField.testFlag(this.wbsTypeFlags, WbsTypeFlags.IsDefaultWbsType);
  }

  set isKeyType(value: boolean) {
      if (value)
          this.wbsTypeFlags = FlagField.setFlag(this.wbsTypeFlags, WbsTypeFlags.IsDefaultWbsType);
      else
          this.wbsTypeFlags = FlagField.clearFlag(this.wbsTypeFlags, WbsTypeFlags.IsDefaultWbsType);
  }

  get isJobCostCategoryType(): boolean {
      return FlagField.testFlag(this.wbsTypeFlags, WbsTypeFlags.IsJobCostCategoryType);
  }

  get isHierarchyHeadPlaceholderType(): boolean {
      return FlagField.testFlag(this.wbsTypeFlags, WbsTypeFlags.IsHierarchyHeadPlaceholder);
  }

  // get flags(): number {
  //     return this.wbsTypeFlags as number;
  // }

  // set flags(value: number) {
  //     this.wbsTypeFlags = value as WbsTypeFlags;
  // }

  private addWbsItem(wbsType: WbsType, wbsItem: WbsItem) {
      wbsItem.wbsType = wbsType;
      wbsItem.wbsTypeId = wbsType.id;
      //wbsItem.estimate = wbsType.estimate;
      wbsItem.estimateId = wbsType.estimate === undefined ? "" : wbsType.estimate.id;
  }

  public connectWbsItemToEstimateItem(estimateItem: EstimateItem, wbsItem: WbsItem) {
      if (estimateItem.wbsItemsByCode === undefined)
          estimateItem.wbsItemsByCode = {};

      const code = this.code;
      estimateItem.wbsItemsByCode[code] = wbsItem;
  }

  get unassignedWbsItem(): WbsItem | undefined {
      // cache this the first time it is requested
      if (!this._unassignedWbsItem) {
          //let wbsItems = this.wbsItems.getAll();
          this._unassignedWbsItem = this.wbsItems.firstOrDefault(wbsItem => wbsItem.isUnassignedWbsItem);

          // if (!this._unassignedWbsItem) {
          //     let unassignedWbsItem = this.createUnassignedWbsItem();

          //     if (this.parentWbsType && unassignedWbsItem) {
          //         unassignedWbsItem.parentWbsItem = this.parentWbsType.unassignedWbsItem;
          //     }

          //     this._unassignedWbsItem = unassignedWbsItem;
          // }
      }

      return this._unassignedWbsItem;
  }

  get wbsItemsHaveCodes(): boolean {
      // tslint:disable-next-line: no-bitwise
      return  ! FlagField.testFlag(this.wbsTypeFlags, WbsTypeFlags.NoCodeField);
  }

  set wbsItemsHaveCodes(value: boolean) {
      const noCode = !value;
      if (noCode)
          this.wbsTypeFlags = FlagField.setFlag(this.wbsTypeFlags, WbsTypeFlags.NoCodeField);
      else
          this.wbsTypeFlags = FlagField.clearFlag(this.wbsTypeFlags, WbsTypeFlags.NoCodeField);
  }

  get codeIsKey(): boolean {
      return FlagField.testFlag(this.wbsTypeFlags, WbsTypeFlags.CodeKey);
  }

  set codeIsKey(value: boolean) {
      if (value)
          this.wbsTypeFlags = FlagField.setFlag(this.wbsTypeFlags, WbsTypeFlags.CodeKey);
      else
          this.wbsTypeFlags = FlagField.clearFlag(this.wbsTypeFlags, WbsTypeFlags.CodeKey);
  }

  get nameIsKey(): boolean {
      return FlagField.testFlag(this.wbsTypeFlags, WbsTypeFlags.NameKey);
  }

  set nameIsKey(value: boolean) {
      if (value)
          this.wbsTypeFlags = FlagField.setFlag(this.wbsTypeFlags, WbsTypeFlags.NameKey);
      else
          this.wbsTypeFlags = FlagField.clearFlag(this.wbsTypeFlags, WbsTypeFlags.NameKey);
  }

  public getFieldValue(fieldName: string): any {
      //if (this.groupType == ViewRecGroupType.GrandTotal) {
      //    return undefined;
      //}

      const value = FieldPath.getValueFromPropertyPath(this, fieldName);
      return value;
  }

  public recalcOnFieldChange(fieldNameChanged: string, oldValue: any, newValue: any): TrackableChangeUpdate {
    const trackableChangeUpdate = new TrackableChangeUpdate(this.id, this.typeId, fieldNameChanged, oldValue, newValue);
        
    return trackableChangeUpdate;
  }
}


export class WbsItemBase extends EstimatingEntity {
  workBreakDownTypeId: string;

  parentWorkBreakDownId: string; // if this is a hierachical WBS

  code: string;
  name: string;
  wbsFlags: WbsItemFlags;
  quantity: number;
  unit: string;
  keyQuantityType: string;
  //unitCost: number;
  //total: number;
  
  // alternate stuff does not go here, these are runtime and do not get updated to the service.  These are down in class WbsItem below
  //isAlternateActive: boolean;
  //isAlternateChildrenExclusive: boolean; // radio button children

  get title(): string {
      return `${this.code || ''} ${this.name || ''}`.trim();
  }
}

export class WbsItem extends WbsItemBase {
  static typeId = TypeId.WbsItem;
  static nameof = (name: keyof WbsItem) => name;
  static typeDisplayName = "Wbs Item"; // nomenclature
  //static serverRoute = "estimating/estimatewbses";
  // Must match that of EstimateWbs
  static maxNameLength = 200;

  // connect these as soon as viable
  private _wbsType: WbsType | undefined;
  private _parentWbsItem: WbsItem | undefined;  // if this is a hierachical WBS
  public costTypeTotals: object; // used by JobCostCategory

  total: number; // we do not save this to the backend
  usedByCount: number;
  
  get isAssigned(): boolean {
    return this.usedByCount > 0;
  }
  get unitCost(): number {
    return this.quantity ? this.total / this.quantity : 0;
  }

  isAlternateActive: boolean = true; // better default case
  isAlternateChildrenExclusive: boolean = false; // radio button children

  // this is just an idea... remember the alternate expand state
  isAlternateExpanded: boolean = false;

  constructor(estimateOrEstimateId: string | Estimate, id: string, code?: string, name?: string, wbsTypeOrWbsTypeId?: WbsType | string, parentWbsItemId?: string) {
      super(estimateOrEstimateId, WbsItem.typeId, id);

      this.code = code ? code :"";
      this.name = name ? name :"";
      if (typeof parentWbsItemId === "string")
          this.parentWbsItemId = parentWbsItemId as string;

      if (typeof wbsTypeOrWbsTypeId === "string") {
          this.wbsTypeId = wbsTypeOrWbsTypeId as string;

      //} else if (wbsTypeOrWbsTypeId instanceof Object) {
      //} else if (typeof wbsTypeOrWbsTypeId === "object") {
      } else if (wbsTypeOrWbsTypeId instanceof WbsType) {
          this.wbsType = wbsTypeOrWbsTypeId;
          this.wbsTypeId = this.wbsType.id;

          if ( ! this.wbsType.wbsItemsHaveCodes)
              this.code = "";

          this.wbsType.wbsItems.add(this);
      }

      this.initialize();
  }

  private initialize() {
      this.total = 0;
      this.usedByCount = 0;
  }

  get alternateActiveIcon(): string {
      if ( ! this.isAlternateActive)
          return "";

      if (this.parentWbsItem?.isAlternateChildrenExclusive)
          return "radio";
          
      return "check";
  }

  private _level: number;
  get level(): number {
    // tslint:disable-next-line: triple-equals
    if (this._level == undefined) {
        if (this.wbsType?.wbsHierarchy?.wbsTypes)
          this._level = this.wbsType.wbsHierarchy.wbsTypes.indexOf(this.wbsType);
        else
          this._level = 0;
    }
    return this._level;
  }

  get isLowestLevel(): boolean {
    return this.wbsType.isLowestLevel;
  }  
  // this is one of the fields that are still name-misalligned with the server
  get parentWbsItemId(): string {
      return this.parentWorkBreakDownId;
  }

  set parentWbsItemId(value: string) {
      this.parentWorkBreakDownId = value;
  }

  get wbsTypeId(): string {
      return this.workBreakDownTypeId;
  }

  set wbsTypeId(value: string) {
      this.workBreakDownTypeId = value;
  }

  getChildItems(): WbsItem[] {
    const childLevel = this.level + 1;
   
    if ( ! this.wbsType?.wbsHierarchy?.wbsTypes)
      return [];

    if (childLevel >= this.wbsType.wbsHierarchy.wbsTypes.length)
        return [];

    const childWbsType = this.wbsType.wbsHierarchy.wbsTypes[childLevel];
    const children = childWbsType.wbsItems.filter(wbsItem => wbsItem.parentWbsItemId === this.id);     
    return children;
    }

  // this is one of the fields that are still name-misalligned with the server
  get wbsItemFlags(): number {
      return this.wbsFlags;
  }

  set wbsItemFlags(value: number) {
      this.wbsFlags = value;
  }

    private static defaultWbsItem: WbsItem;
  private static defaultWbsItemObject: object;

  // We maintain a default record has all basic fields (number, boolean, string, Date) assigned with a default value and
  // also a record that contains only the basic fields (be they properties or actual field)).
  // In C#, properties of a class are enumerable, but not so in Typescript/Javascript.
  // So defaultObjectKeys() uses the defaultObhect to get a list of field names.
  private static setUpWbsItemDefaults() {
      const defaultEstimatingEntity = EstimatingEntity.defaultRecord();
      const defaultRec = { ...defaultEstimatingEntity } as WbsItem;      
      const defaultObject = {};
      Object.assign(defaultObject, EstimatingEntity.defaultObject());

      Object.setPrototypeOf(defaultRec, WbsItem.prototype);

      defaultObject[WbsItem.nameof("id")] = "";
      defaultObject[WbsItem.nameof("estimateId")] = "";

      defaultObject[WbsItem.nameof("parentWbsItemId")] = "";
      defaultObject[WbsItem.nameof("wbsTypeId")] = "";

      defaultObject[WbsItem.nameof("order")] = 0;

      defaultObject[WbsItem.nameof("code")] = "";
      defaultObject[WbsItem.nameof("name")] = "";
      defaultObject[WbsItem.nameof("wbsFlags")] = 0;
      defaultObject[WbsItem.nameof("quantity")] = 0;
      defaultObject[WbsItem.nameof("unit")] = "";
      defaultObject[WbsItem.nameof("keyQuantityType")] = "";

      Object.assign(defaultRec, defaultObject);
      WbsItem.defaultWbsItem = defaultRec;
      WbsItem.defaultWbsItemObject = defaultObject;
  }

  // Mainly for UT
  static resetDefaults() {
      WbsItem.defaultWbsItem = undefined;
      WbsItem.defaultWbsItemObject = undefined;
  }

  static defaultRecord(): WbsItem {
      if (WbsItem.defaultWbsItem === undefined)
          WbsItem.setUpWbsItemDefaults();

      return WbsItem.defaultWbsItem;
  }

  static defaultObject(): object {
      if (WbsItem.defaultWbsItemObject === undefined)
          WbsItem.setUpWbsItemDefaults();

      return WbsItem.defaultWbsItemObject;
  }

  static defaultObjectKeys(): string[] {
      if (WbsItem.defaultWbsItemObject === undefined)
          WbsItem.setUpWbsItemDefaults();

      return Object.keys(WbsItem.defaultObject());
  }

  defaultObjectKeys(): string[] {
      return WbsItem.defaultObjectKeys();
  }

  get orderFieldName(): string {
      return WbsItem.nameof("order");
  }

  copyToWbsEstimateIntersectDto(dto: WbsEstimateIntersectDto) {
    dto.estimateId = this.estimateId;
    dto.wbsTypeId = this.wbsTypeId;
    dto.wbsId = this.isUnassignedWbsItem ? "" : this.id; // special case, unassigned wbs items don't exist in services, id is a temp dummy id
    dto.quantity = this.quantity ?? 0;
    dto.unit = this.unit ?? "";
    dto.keyQuantityType = this.keyQuantityType ?? "";
    dto.isAlternateActive = this.isAlternateActive;
    dto.isAlternateChildrenExclusive = this.isAlternateChildrenExclusive;
  }

  copyFromWbsEstimateIntersectDto(dto: WbsEstimateIntersectDto) {
    this.quantity = dto.quantity ?? 0;
    this.unit = dto.unit ?? "";
    this.keyQuantityType = dto.keyQuantityType ?? "";
    this.isAlternateActive = dto.isAlternateActive;
    this.isAlternateChildrenExclusive = dto.isAlternateChildrenExclusive;
  }    


  get parentWbsItem(): WbsItem | undefined {
      const parentWbsItem = this._parentWbsItem;

      if (!parentWbsItem && this.parentWbsItemId && this.wbsType) {
          const parentWbsItemId = this.parentWbsItemId;
          const parentWbsType = this.wbsType.parentWbsType;
          if (parentWbsType) {
              const parentWbsItem = parentWbsType.wbsItems.firstOrDefault(wbsItem => wbsItem.id === parentWbsItemId);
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
          this.parentWbsItemId = "";
  }

  // this is just to paper over some differences between cost library WbsItem and estimate WbsItem
  get parent(): WbsItem | undefined {
      return this.parentWbsItem;
  }

  set parent(wbsItem: WbsItem | undefined) {
      this.parentWbsItem = wbsItem;
  }

  set wbsType(value: WbsType | undefined) {
      this._wbsType = value;
      this.wbsTypeId = value ? value.id : "";
  }

  get wbsType(): WbsType | undefined {
      return this._wbsType;
  }

  get typeDisplayName(): string {
      return WbsItem.typeDisplayName;
  }

  // get serverRoute(): string {
  //     return WbsItem.serverRoute;
  // }

  get isUnassignedWbsItem(): boolean {
      return FlagField.testFlag(this.wbsItemFlags, WbsItemFlags.IsUnassignedWbs);
  }

  get hasKeyQuantityType(): boolean {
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
      if (value) {    // Filters out undef, null and ''
          const parts = value.split("\t");
          this.code = parts[0];
          if (parts.length > 1) {
              this.name = parts[1];
          }
      }
  }

  public static createUnassignedWbsItem(estimateId: string, id: string, wbsType: WbsType): WbsItem | undefined {
      let unassignedItem: WbsItem | undefined;
      //if (wbsType) {
      unassignedItem = new WbsItem(estimateId, id);
      unassignedItem.wbsType = wbsType;
      unassignedItem.wbsTypeId = wbsType.id;
      unassignedItem.wbsItemFlags = FlagField.setFlag(unassignedItem.wbsItemFlags, WbsItemFlags.IsUnassignedWbs);
      unassignedItem.name = wbsType.unassignedWbsItemName;
      unassignedItem.code = "";

      if (wbsType.parentWbsType) {
          unassignedItem.parentWbsItem = wbsType.parentWbsType.unassignedWbsItem;
      }
      //}

      return unassignedItem;
  }
/*
  public recalcOnFieldChange(fieldNameChanged: string, oldValue: any, newValue: any): TrackableChangeUpdate {
      //const isGroupRow = this instanceof WbsItemGroupRow;
      const trackableChangeUpdate = new TrackableChangeUpdate(this.id, this.typeId, fieldNameChanged, oldValue, newValue);

      let quantity = Undefined.toZero(this.quantity);
      const unitCost = Undefined.toZero(this.unitCost);
      const total = Undefined.toZero(this.total);

      //if (!isGroupRow) { TODO if we ever support wbsitem group rows

          switch (fieldNameChanged) {
              case FieldPath.nameof<WbsItem>("quantity"):
              case FieldPath.nameof<WbsItem>("unitCost"): {
                  if (total !== quantity * unitCost) {
                      const previous = this.total;
                      this.total = quantity * unitCost;
                      trackableChangeUpdate.addFieldChange(WbsItem.nameof("total"), previous, this.total);
                  }
                  break;
              }

              case FieldPath.nameof<WbsItem>("total"): {
                  if (quantity === 0) {
                      quantity = 1;
                      const previous = this.quantity;
                      this.quantity = 1;
                      trackableChangeUpdate.addFieldChange(WbsItem.nameof("quantity"), previous, this.quantity);
                  }

                  if (unitCost !== total / quantity) {
                      const previous = this.unitCost;
                      this.unitCost = total / quantity;
                      trackableChangeUpdate.addFieldChange(WbsItem.nameof("unitCost"), previous, this.unitCost);
                  }
                  break;
              }
          }
      //else {
      //
      //}

      return trackableChangeUpdate;
  }
*/

  public fieldChangeRequiresRecalc(fieldName: string): boolean {
      if (fieldName === FieldPath.nameof<WbsItem>("code") || fieldName === FieldPath.nameof<WbsItem>("name"))
          return false;

      return true;
  }

  get totalingFields(): string[] {

      const fields: string[] = [FieldPath.nameof<WbsItem>("total")];

      // if (this.estimate && this.wbsType && this.wbsType.isJobCostCategoryType) {
      //     //let costTypes = this.estimate.getCostTypesAsArray();
      //     this.estimate.costTypes.forEach(costType => {
      //         let fieldName = FieldPath.nameof<WbsItem>("costTypeTotals") + "." + costType.code + "." + FieldPath.nameof<WbsItemCostTypeTotal>("total");
      //         fields.push(fieldName);
      //     });
      // }

      return fields;
  }

  // copy the "normal" unique fields from an WbsItem to this
  clone(copyTo?: WbsItem): WbsItem {
      const defaultKeys = this.defaultObjectKeys();
      const copyFrom = this;

      if ( ! copyTo)
        copyTo = new WbsItem(copyFrom.estimate, copyFrom.id);

      defaultKeys.forEach(propName => {
          const fromVal = copyFrom[propName];
          if (fromVal !== undefined)
              copyTo[propName] = fromVal;
      });

      return copyTo;        
  }

  public fieldChangeAllowed(fieldName: string, changeMethod: ChangeMethod): boolean {
      let allowed = true;

      // basic rule - cannot edit grandtotal row
      //allowed = (this.groupType !== ViewRecGroupType.GrandTotal);

      //if (allowed) {
          // TODO: this is the basics, may beed to add to these tests
          switch (fieldName) {
              case FieldPath.nameof<WbsItem>("total"):
              case FieldPath.nameof<WbsItem>("unitCost"):
              {
                  allowed = !this.hasKeyQuantityType;
                  break;
              }

              case FieldPath.nameof<WbsItem>("name"):
              case FieldPath.nameof<WbsItem>("code"):
              {
                  allowed = !this.isUnassignedWbsItem;
                  break;
              }
          }
      //}

      return allowed;
  }

  getFieldValue(fieldName: string): any {
      /*
      if (this.groupType == ViewRecGroupType.GrandTotal) {
          const nameof = <T>(name: keyof T) => name;
          if (fieldName != nameof<WbsItem>("name") && this.wbsType != undefined) {
              let fieldInfo = this.wbsType.wbsItemFieldInfos.find(v => v.fieldName == fieldName);
              if (fieldInfo && fieldInfo.dataType != DataType.Number)
                  return undefined;
          }
      }
      */
      const value = FieldPath.getValueFromPropertyPath(this, fieldName);

      return value;
  }

  toDto(sparse: boolean = false): object {
      const dto: any = {};
      const defaultWbsItem = WbsItem.defaultRecord();
      const defaultWbsItemKeys = this.defaultObjectKeys();

      defaultWbsItemKeys.forEach(key => {
        //  if (key !== WbsItem.nameof("id")) {
              if (this[key] !== undefined)
                  dto[key] = this[key];
              else if (!sparse)
                  dto[key] = defaultWbsItem[key];
         // }
      });

      return dto;
  }

  isUnassignedField(fieldName: string): boolean {
      const parentWbsItemText = FieldPath.nameof<WbsItem>("parentWbsItem");
      let parentWbsItem: WbsItem | undefined;

      if (fieldName === parentWbsItemText)
          parentWbsItem = this.parentWbsItem;
      else {
          const wbsItemsDot = parentWbsItemText + ".";
          if (fieldName.startsWith(wbsItemsDot)) {
              if (fieldName.endsWith(parentWbsItemText)) {
                  parentWbsItem = FieldPath.getValueFromPropertyPath(this, fieldName) as WbsItem;
              } else {
                  const parts = fieldName.split(".");
                  fieldName = "";
                  for (let ix = 0; ix < parts.length - 1; ++ix)
                      fieldName += parts[ix];

                  parentWbsItem = FieldPath.getValueFromPropertyPath(this, fieldName) as WbsItem;
              }
          }
      }

      if (parentWbsItem === undefined || parentWbsItem.isUnassignedWbsItem)
          return true;

      return false;
  }


  public copyFieldValue(entityFrom: EstimatingEntity, fieldName: string): any {

      // when copying a wbsItem's parent wbsItem fields, since wbsItem's are by ref, we just copy the ref, not the field
      const parentWbsItem = FieldPath.nameof<WbsItem>("parentWbsItem");
      const wbsItemsDot = parentWbsItem + ".";
      if (fieldName.startsWith(wbsItemsDot)) {
          fieldName = parentWbsItem;
      }

      const value = entityFrom.getFieldValue(fieldName);
      if (typeof value === "undefined")
          return value;


      return this.setFieldValue(fieldName, value);
  }

  public clearWbsItemTotal() {
      this.total = 0;
      //this.unitCost = 0;
    // DVRBCB
      // if (this.costTypeTotals) {
      //     for (let prop in this.costTypeTotals) {
      //         let wbsItemCostTypeTotal = this.costTypeTotals[prop] as WbsItemCostTypeTotal;
      //         wbsItemCostTypeTotal.total = 0;
      //         wbsItemCostTypeTotal.unitCost = 0;
      //     }
      // }
  }

  public addToWbsItemCostTypeTotals(code: string, valueToAdd: number) {
      // DVRBCB
      // if (valueToAdd) {
      //     if (!this.costTypeTotals)
      //         this.costTypeTotals = {};

      //     let wbsItemCostTypeTotal = this.costTypeTotals[code] as WbsItemCostTypeTotal;
      //     if (!wbsItemCostTypeTotal) {
      //         wbsItemCostTypeTotal = new WbsItemCostTypeTotal(0, 0);
      //         this.costTypeTotals[code] = wbsItemCostTypeTotal;
      //     }

      //     wbsItemCostTypeTotal.total += valueToAdd;
      //     wbsItemCostTypeTotal.unitCost = 0;
      //     if (this.quantity)
      //         wbsItemCostTypeTotal.unitCost = wbsItemCostTypeTotal.total / this.quantity;
      // }
  }

  public static categorizeWbsItemFields(fields: FieldInfo[]): DisplayCategory[] {
    const displayCategories: DisplayCategory[] = [];
    let category: DisplayCategory;
    let members: FieldInfo[];
    // remove any any id fields.

    //if (environment.env !== "dev")
      members = fields.filter(f => !(f.fieldName === "id" || f.fieldName.endsWith("Id")));
   // else  
    //  members = fields;

    category = new DisplayCategory("", "", members);
    displayCategories.push(category);

    displayCategories.forEach(dc => {
        dc.memberNameProperty = FieldPath.nameof<FieldInfo>("fieldDisplayName");
        dc.memberKeyProperty = FieldPath.nameof<FieldInfo>("fieldName");
    });

    return displayCategories;
  }
}

export class WbsItemCostTypeTotal {
  constructor(public total: number, public unitCost: number) {
  }
}

// DVRBCB
// this is an idea for not carrying about a group type on an estrec
export class WbsItemGroupRow extends WbsItem  {//implements EstimatingGroupEntity {
  //level: number;
  //sorts: ViewSortInfo[];
  //groupType: ViewRecGroupType;

  constructor(estimateOrEstimateId: string | Estimate, id: string = "", parentWbsTypeOrWbsTypeId?: string | WbsType, parentWbsItemId?: string) {
      super(estimateOrEstimateId, id, "", "", parentWbsTypeOrWbsTypeId, parentWbsItemId);
  }
}
