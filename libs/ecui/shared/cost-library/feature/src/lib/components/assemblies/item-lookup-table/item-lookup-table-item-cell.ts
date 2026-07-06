import { FieldPath } from "@hcworkspace/ecui/utils-common";
import { ItemLookupTableRow } from "./item-lookup-table-row";

export class ItemLookupTableItemCell {
    private static readonly separator = " - ";

    constructor (public itemId: string, public code: string, public description: string) {
    }

    public getTitle(): string {
      let title = "";
      if (this.code && this.description) {
        title =  this.code + ItemLookupTableItemCell.separator + this.description;
      } else if (this.code) {
        title = this.code;
      } else {
        title = this.description;
      }

      return title;
    };
  
    static isItemCellFieldName(fieldName: string): boolean {
      return fieldName == FieldPath.nameof<ItemLookupTableRow>("itemCell");
    }  
  }
