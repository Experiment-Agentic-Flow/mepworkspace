import { FieldPath } from '../field/fieldpath';
import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';
import { ChangeType } from '@hcworkspace/ecui/utils-common-model';

export class TrackableChange {
  public baseItemId: string;
  constructor(
    public idOfRow: string,
    public idOfRecord: string,
    public typeIdOfRecord: string,
    public changeType: ChangeType,
    public changeMethod: ChangeMethod
  ) {}
}

// this track a field change and all related cascaded filed change s (due to recalc or whatever)
export class TrackableChangeUpdate extends TrackableChange {
  baseChangeFieldName: string = '';
  // these contain the 'from' and 'to' values for the change to the 'baseChangeFieldName', and all the cascaded changes
  fromValues: { [fieldName: string]: any } = {};
  toValues: { [fieldName: string]: any } = {};

  constructor(
    idOfRow: string,
    idOfRecord: string,
    typeIdOfRecord: string,
    baseChangeFieldName: string,
    oldValue?: any,
    newValue?: any
  ) {
    super(idOfRow, idOfRecord, typeIdOfRecord, ChangeType.Update, ChangeMethod.Unknown);
    if (baseChangeFieldName) {
      this.baseChangeFieldName = baseChangeFieldName;
      // do we have oldValue?
      if (arguments.length > 4) { //ewe! this is ugly!
        this.addFieldChange(baseChangeFieldName, oldValue, newValue);
      }
    }
  }

  addFieldChange(fieldName: string, previousValue: any, currentValue: any) {
    if (previousValue !== currentValue) {
      //if (previousValue != undefined)
      FieldPath.setValueFromPropertyPath(this.fromValues, fieldName, previousValue);
      //if (currentValue != undefined)
      FieldPath.setValueFromPropertyPath(this.toValues, fieldName, currentValue);
    }
  }

  combine(trackableChanges: TrackableChangeUpdate) {
    this.toValues = { ...this.toValues, ...trackableChanges.toValues };
    this.fromValues = { ...this.fromValues, ...trackableChanges.fromValues };
  }

  toString(): string {
    let fromPaths = FieldPath.getPropertyPathsFromObject(this.fromValues, 3);
    let toPaths = FieldPath.getPropertyPathsFromObject(this.toValues, 3);
    let paths = [];
    let text = "";

    fromPaths.forEach(entry => {
      if (paths.indexOf(entry) < 0) {
        paths.push(entry);
      }
    });
    toPaths.forEach(entry => {
      if (paths.indexOf(entry) < 0) {
        paths.push(entry);
      }
    });

    paths.forEach(entry => {
      const toValue = FieldPath.getValueFromPropertyPath(this.toValues, entry);
      const fromValue = FieldPath.getValueFromPropertyPath(this.fromValues, entry);
      if (toValue != fromValue) {
        if (text) {
          text += ", ";
        }

        text += entry + " " + fromValue + " " + toValue;
      }
    });

    if (this.baseChangeFieldName) {
      text = "baseFieldName: " + this.baseChangeFieldName + ", " + text;
    }

    return text;
  }
}

export class TrackableChangeAddRecord extends TrackableChange {
  addedRecord: { id: string, typeId: string };
  constructor(addedRecord: { id: string; typeId: string }, changeMethod = ChangeMethod.Unknown) {
    super("", addedRecord.id, addedRecord.typeId, ChangeType.Add, changeMethod);
    this.addedRecord = addedRecord;
  }
}

export class TrackableChangeDeleteRecord extends TrackableChange {
  deletedRecord: { id: string, typeId: string };
  constructor(deletedRecord: {id: string; typeId: string }, changeMethod = ChangeMethod.Unknown) {
    super("", deletedRecord.id, deletedRecord.typeId, ChangeType.Delete, changeMethod);
    this.deletedRecord = deletedRecord;
  }
}
