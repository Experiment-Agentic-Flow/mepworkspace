import { Guid } from 'guid-typescript';
import { FieldPath, TrackableChangeUpdate } from '@hcworkspace/ecui/utils-common';
import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';
import { ItemLookupTableItemCell } from './item-lookup-table-item-cell';
import { ItemLookupTableVariableCell } from './item-lookup-table-variable-cell';

export class ItemLookupTableRow {
  static typeId = 'itemLookupTableRowTypeId';
  private static readonly separator = ' - ';
  public typeId = ItemLookupTableRow.typeId;
  public id: string;
  public itemCell: ItemLookupTableItemCell;
  public variableCells: ItemLookupTableVariableCell[];

  constructor() {
    this.id = Guid.create().toString();
    this.itemCell = new ItemLookupTableItemCell('', '', '');
    this.variableCells = [];
  }

  public getTitle(): string {
    let title = '';
    if (this.itemCell.code && this.itemCell.description) {
      title = this.itemCell.code + ItemLookupTableRow.separator + this.itemCell.description;
    } else if (this.itemCell.code) {
      title = this.itemCell.code;
    } else if (this.itemCell.description) {
      title = this.itemCell.description;
    }

    return title;
  }

  public static isItemCellFieldName(fieldName: string): boolean {
    return fieldName == FieldPath.nameof<ItemLookupTableRow>('itemCell');
  }

  public same(itemTableTableRowOther: ItemLookupTableRow): boolean {
    if (JSON.stringify(itemTableTableRowOther.itemCell) !== JSON.stringify(this.itemCell)) {
      return false;
    }

    if (JSON.stringify(itemTableTableRowOther.variableCells) !== JSON.stringify(this.variableCells)) {
      return false;
    }

    return true;
  }

  public setFieldValue(fieldName: string, value: any): any {
    return ItemLookupTableRow.setFieldValueTo(this, fieldName, value);
  }

  // we need a static method that we can bind to the viewrec manager
  public static setFieldValueTo(row: ItemLookupTableRow, fieldName: string, value: any): any {
    return FieldPath.setValueFromPropertyPath(row, fieldName, value);
  }

  public getFieldValue(fieldName: string): any {
    const value = FieldPath.getValueFromPropertyPath(this, fieldName);
    return value;
  }

  public copyFieldValue(row: ItemLookupTableRow, fieldName: string): any {
    return ItemLookupTableRow.copyFieldValueFromTo(this, row, fieldName);
  }

  // might need a static version of this for view generation handling of copying values.  Handy for Paste cell too
  public static copyFieldValueFromTo(
    memberTo: ItemLookupTableRow,
    memberFrom: ItemLookupTableRow,
    fieldName: string
  ): any {
    const value = FieldPath.getValueFromPropertyPath(memberFrom, fieldName);

    if (ItemLookupTableItemCell.isItemCellFieldName(fieldName)) {
      memberTo.itemCell = new ItemLookupTableItemCell(
        memberFrom.itemCell.itemId,
        memberFrom.itemCell.code,
        memberFrom.itemCell.description
      );
    } else {
      if (typeof value === 'undefined') {
        return value;
      }

      return memberTo.setFieldValue(fieldName, value);
    }
  }

  public fieldChangeAllowed(fieldName: string, changeMethod: ChangeMethod): boolean {
    let allowed = false;

    if (ItemLookupTableRow.isItemCellFieldName(fieldName)) {
      allowed = true;
    }

    return allowed;
  }

  public createTrackableChange(fieldNameChanged: string, oldValue: any, newValue: any): TrackableChangeUpdate {
    return ItemLookupTableRow.createTrackableChange(this, fieldNameChanged, oldValue, newValue);
  }

  // The change to the value of the field named by fieldNameChanged has already been applied to the record.
  public static createTrackableChange(
    row: ItemLookupTableRow,
    fieldNameChanged: string,
    oldValue: any,
    newValue: any
  ): TrackableChangeUpdate {
    const trackableChangeUpdate = new TrackableChangeUpdate(
      row.id,
      row.id,
      ItemLookupTableRow.typeId,
      fieldNameChanged
    );
    trackableChangeUpdate.addFieldChange(fieldNameChanged, oldValue, newValue);

    return trackableChangeUpdate;
  }
}
