import { ViewGroupRec, ViewRecGroupType, ViewSortInfo } from '@hcworkspace/ecui/ui-common';
import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';
import { TwineRec } from './twine-rec';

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
