import { Estimate } from './Estimate';
import { ViewRec, ViewGroupRec, ViewRecGroupType, ViewSortInfo, ViewRow } from '@hcworkspace/ecui/ui-common';
import { TrackableChangeUpdate, FieldPath } from '@hcworkspace/ecui/utils-common';
import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';

export abstract class TwineRec implements ViewRec {
  private static defaultTwineRec: TwineRec;
  private static defaultTwineRecObject: object;
  // primary key for all entities
  id: string;

  // This is the "natural" order of the records.  It should be unique and preferably sequential (i.e 3,4,5,6,7) but gaps are fine (e.g. 3,4,7,9,10).
  // For EstimateItems, this is like the WinEst "TakeoffIndex".
  // For WbsItems, it would be the order the user prefers to see them listed if they are not sorting by code or name.
  // This is used as the final sort of items, after all the requested sorts have been applied.  So it is the tiebreaker,
  // and makes all sorting "stable" (which basically means consistent - adding another item would not cause two adjacent items to
  // switch places as a result of the way the sorting algorithm worked)
  order: number;

  typeId: string;

  isDeleted: boolean;

  // required for grouped tables
  //level: number;
  //sorts: ViewSortInfo[];
  //groupType: ViewRecGroupType;

  constructor(typeId: string, id: string) {
    this.id = id === undefined ? '' : id;

    this.typeId = typeId;
    //this.groupType = ViewRecGroupType.None;
    this.order = 0;
    this.isDeleted = false;
    //this.level = 0;
  }

  // We maintain a default record has all basic fields (number, boolean, string, Date) assigned with a default value and
  // also a record that contains only the basic fields (be they properties or actual field)).
  // In C#, properties of a class are enumerable, but not so in Typescript/Javascript.
  // So defaultObjectKeys() uses the defaultObhect to get a list of field names.
  private static setUpTwineRecDefaults() {
    const defaultRec = {} as TwineRec;
    const defaultObject = {};

    // [ED = 041118] Why setPrototypeOf instead of just new?
    // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/setPrototypeOf
    // [DVR] because we don't want to new up the item, we just want a bare object with just the default fields set to the default value
    Object.setPrototypeOf(defaultRec, TwineRec.prototype);

    defaultObject[FieldPath.nameof<TwineRec>('id')] = '';
    defaultObject[FieldPath.nameof<TwineRec>('isDeleted')] = false;

    Object.assign(defaultRec, defaultObject);
    TwineRec.defaultTwineRec = defaultRec;
    TwineRec.defaultTwineRecObject = defaultObject;
  }

  static defaultRecord(): TwineRec {
    if (TwineRec.defaultTwineRec === undefined) {
      TwineRec.setUpTwineRecDefaults();
    }

    return TwineRec.defaultTwineRec;
  }

  static defaultObject(): object {
    if (TwineRec.defaultTwineRecObject === undefined) {
      TwineRec.setUpTwineRecDefaults();
    }

    return TwineRec.defaultTwineRecObject;
  }

  static defaultObjectKeys(): string[] {
    if (TwineRec.defaultTwineRecObject === undefined) {
      TwineRec.setUpTwineRecDefaults();
    }

    return Object.keys(TwineRec.defaultObject());
  }

  defaultObjectKeys(): string[] {
    return TwineRec.defaultObjectKeys();
  }


  // JSON.stringify looks for this 'toJSON()' method
  public toJSON(): object {
    const json: object = {};
    const defaultKeys = this.defaultObjectKeys();

    defaultKeys.forEach(key => {
      if (this[key] !== undefined) {
        json[key] = this[key];
      }
    });

    return json;
  }

  get orderFieldName(): string | undefined {
    return undefined;
  }

  get totalingFields(): string[] {
    return [];
  }

  isUnassignedField(fieldName: string): boolean {
    return false;
  }

  rowCreated(row: ViewRow): void {
    //console.log("row created");
  }

  getChildItems(): ViewRec[] {
    return [];
  }

  get hasChildItems(): boolean {
    return false;
  }

  public copyFieldValue(entityFrom: TwineRec, fieldName: string): any {
    const value = FieldPath.getValueFromPropertyPath(entityFrom, fieldName);
    if (typeof value === 'undefined') {
      return value;
    }

    return FieldPath.setValueFromPropertyPath(this, fieldName, value);
  }

  public setFieldValue(fieldName: string, value: any): any {
    return FieldPath.setValueFromPropertyPath(this, fieldName, value);
  }

  public getFieldValue(fieldName: string): any {
    return FieldPath.getValueFromPropertyPath(this, fieldName);
  }

  public fieldChangeRequiresRecalc(fieldName: string): boolean {
    return true;
  }

  public fieldChangeRequiresRetotal(fieldName: string): boolean {
    return true;
  }

  public fieldChangeAllowed(fieldName: string, changeMethod: ChangeMethod): boolean {
    return true;
  }

  public recordDeleteAllowed(changeMethod: ChangeMethod): boolean {
    return true;
  }

  public recalcOnFieldChange(fieldNameChanged: string, oldValue: any, newValue: any): TrackableChangeUpdate {
    // nothing to do
    const trackableChangeUpdate = new TrackableChangeUpdate(this.id, this.id, this.typeId, fieldNameChanged, oldValue, newValue);

    return trackableChangeUpdate;
  }

  // this is to process user changes (edits, filldowns, pastes, etc)
  // return true if the change went through.  The change can return false if the new field value is same as
  // the old field value, or if the change was reject due to breaking some sort of rules
  public userChangedField(fieldName: string, value: any): boolean {
    const oldValue = this.getFieldValue(fieldName);
    const newValue = value;
    const oldType = typeof oldValue;
    const newType = typeof newValue;

    // was there a change actually made?
    if (oldValue === newValue) {
      return false;
    }

    // user should not be able to do this
    if (newValue == undefined) {
      return false;
    }

    // was there a change actually made (if we treat undefined original value as default type value)?
    if (oldValue == undefined) {
      if (newValue === 0 || newValue === '' || newValue === false) {
        return false;
      }
    }

    this.setFieldValue(fieldName, newValue);

    if (this.fieldChangeRequiresRecalc(fieldName)) {
      this.recalcOnFieldChange(fieldName, undefined, undefined);
    }

    return true;
  }

  get typeDisplayName(): string {
    return 'base record';
  }

  getUserFriendlyTypeName(): string {
    return this.typeDisplayName;
  }
}

export abstract class TwineGroupRec extends TwineRec implements ViewGroupRec {
  // required for grouped tables
  level: number;
  sorts: ViewSortInfo[];
  groupType: ViewRecGroupType;

  public fieldChangeAllowed(fieldName: string, changeMethod: ChangeMethod): boolean {
    let allowed = true;

    if (this.groupType !== ViewRecGroupType.None) {
      // basic rule - cannot edit grandtotal
      allowed = this.groupType !== ViewRecGroupType.GrandTotal;
    }

    return allowed;
  }

  // Uncomment if needed
  /*addSubtractCopyNumbers(fromRec: TwineRec, fieldNames: Array<string>, mode: number, createProps: boolean): void {

        for (let propName of fieldNames) {
            let fromValue = fromRec.getFieldValue(propName);
            let fromType = typeof fromValue;
            let isFromNumber = (fromType === "number");

            if (!isFromNumber && fromType === "undefined") {
                fromValue = 0;
                isFromNumber = true;
            }

            if (isFromNumber) {
                let toVal = this.getFieldValue(propName);

                if (typeof (toVal) !== "number") {
                    if (!createProps)
                        continue;

                    this.setFieldValue(propName, 0);
                    toVal = 0;
                }

                switch (mode) {
                    case 1:
                        toVal = toVal + fromValue;
                        break;
                    case -1:
                        toVal = toVal - fromValue;
                        break;
                    case 0:
                        toVal = fromValue;
                        break;
                }

                this.setFieldValue(propName, toVal);
            }
        }
    }*/

  // totalsComplete(): void {
  //     // nothing to do in the general case
  // }

  // Uncomment if needed
  /*zeroOutTotals(): void {

        let fieldNames = this.totalingFields;

        for (let propName of fieldNames) {
            let value = this.getFieldValue(propName);

            if (typeof (value) == "number")
                this.setFieldValue(propName, 0);
        }
    }

    addToTotals(fromRec: TwineRec, createProps: boolean): void {
        let fieldNames = this.totalingFields;
        this.addSubtractCopyNumbers(fromRec, fieldNames, 1, createProps);
    }

    subtractFromTotals(fromRec: TwineRec, createProps: boolean): void {
        let fieldNames = this.totalingFields;
        this.addSubtractCopyNumbers(fromRec, fieldNames, -1, createProps);
    }

    copyTotals(fromRec: TwineRec, createProps: boolean): void {
        let fieldNames = this.totalingFields;
        this.addSubtractCopyNumbers(fromRec, fieldNames, 0, createProps);
    }*/
}

export class EstimatingEntity extends TwineRec {
  estimateId: string;

  // this should be initialized when the item is attached to an estimate
  estimate: Estimate | undefined;

  constructor(estimateOrEstimateId: string | Estimate, typeId: string, id: string) {
    super(typeId, id);

    const isString = typeof estimateOrEstimateId === 'string';

    if (isString) {
      this.estimateId = estimateOrEstimateId as string;
    } else {
      this.estimate = estimateOrEstimateId as Estimate;
      if (this.estimate) {
        this.estimateId = this.estimate.id;
      }
    }
  }

  get isPending(): boolean {
    return this.id.length > 0 && this.id[0] === '@';
  }
}

export class EstimatingGroupEntity extends TwineGroupRec {
  estimateId: string;

  // this should be initialized when the item is attached to an estimate
  estimate: Estimate | undefined;

  constructor(estimateOrEstimateId: string | Estimate, typeId: string, id: string) {
    super(typeId, id);

    const isString = typeof estimateOrEstimateId === 'string';

    if (isString) {
      this.estimateId = estimateOrEstimateId as string;
    } else {
      this.estimate = estimateOrEstimateId as Estimate;
      if (this.estimate) {
        this.estimateId = this.estimate.id;
      }
    }
  }
}
