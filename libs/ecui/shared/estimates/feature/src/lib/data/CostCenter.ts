import { EstimatingEntity } from './TwineRec';
import { CostItem } from './CostItem';
import { FieldValueRec } from "@hcworkspace/ecui/utils-common";
import { TypeId } from './TypeId';
import { TrackableChangeUpdate } from '@hcworkspace/ecui/ui-common';

//type CostLibrary = Estimate;

export class CostCenterBase extends EstimatingEntity {
  public name: string;
  public code: string;
}

export class CostCenter extends CostCenterBase implements FieldValueRec {
  static typeId = TypeId.CostCenter;
  static typeDisplayName = 'Cost Center';
  private static defaultCostCenter: CostCenter;
  private static defaultCostCenterObject: object;
  static maxNameLength = 50;

  public costItemsByCode: object;

  static nameof = (name: keyof CostCenter) => name;

  constructor(estimateId: string, id: string, name: string, code: string) {
    super(estimateId, CostCenter.typeId, id);

    this.name = name || '';
    this.code = code ? code : this.name.toIdentifier();
    this.initialize();
  }

  // We maintain a default record has all basic fields (number, boolean, string, Date) assigned with a default value and
  // also a record that contains only the basic fields (be they properties or actual field)).
  // In C#, properties of a class are enumerable, but not so in Typescript/Javascript.
  // So defaultObjectKeys() uses the defaultObhect to get a list of field names.
  private static setUpCostCenterDefaults() {
    const defaultEstimatingEntity = EstimatingEntity.defaultRecord();
    const defaultRec = { ...defaultEstimatingEntity } as CostCenter;
    const defaultObject = {};
    Object.assign(defaultObject, EstimatingEntity.defaultObject());

    Object.setPrototypeOf(defaultRec, CostCenter.prototype);

    defaultObject[CostCenter.nameof('id')] = '';
    defaultObject[CostCenter.nameof('estimateId')] = '';

    defaultObject[CostCenter.nameof('name')] = '';
    defaultObject[CostCenter.nameof('code')] = '';

    defaultObject[CostCenter.nameof('order')] = 0;

    Object.assign(defaultRec, defaultObject);
    CostCenter.defaultCostCenter = defaultRec;
    CostCenter.defaultCostCenterObject = defaultObject;
  }

  /* Uncomment if used
  static defaultRecord(): CostCenter {
    if (CostCenter.defaultCostCenter === undefined) CostCenter.setUpCostCenterDefaults();

    return CostCenter.defaultCostCenter;
  }
  
  static defaultObject(): object {
    if (CostCenter.defaultCostCenterObject === undefined) CostCenter.setUpCostCenterDefaults();

    return CostCenter.defaultCostCenterObject;
  }*/

  // Mainly for UT
  static resetDefaults() {
    CostCenter.defaultCostCenterObject = undefined;
  }

  
  static defaultObjectKeys(): string[] {
    if (CostCenter.defaultCostCenterObject === undefined) 
        CostCenter.setUpCostCenterDefaults();

    return Object.keys(CostCenter.defaultCostCenterObject);
  }

  defaultObjectKeys(): string[] {
    return CostCenter.defaultObjectKeys();
  }

  initialize() {
    this.costItemsByCode = {};
  }

  public getAllChildren(): CostItem[] {
    const costItems: CostItem[] = [];
    Object.keys(this.costItemsByCode).forEach(propCostType => {
      const costItem = this.costItemsByCode[propCostType];
        costItems.push(costItem);
    });

    return costItems;
  }

  get typeDisplayName(): string {
    return CostCenter.typeDisplayName;
  }

  public recalcOnFieldChange(fieldNameChanged: string, oldValue: any, newValue: any): TrackableChangeUpdate {
    const trackableChangeUpdate = new TrackableChangeUpdate(this.id, this.typeId, fieldNameChanged, oldValue, newValue);
      
    return trackableChangeUpdate;
  }

  // satisfy IFieldValueRec
  setFieldValue(fieldName: string, value: any): any {
    this[fieldName] = value;
    return value;
  }

  // satisfy IFieldValueRec
  getFieldValue(fieldName: string): any {
    return this[fieldName];
  }
}
