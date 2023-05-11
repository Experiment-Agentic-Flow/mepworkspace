import { Component, Input, Output, EventEmitter } from "@angular/core";
import { TranslocoService } from "@ngneat/transloco";
import { BaseRateColumnRow } from "../../containers/labeqratetable/labeqratetable.component";
import { BaseRateColumn } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { FieldPath } from "@hcworkspace/ecui/utils-common";

@Component({
  selector: "twineworkspace-labeq-base-rate-column-row",
  templateUrl: "./base-rate-column-row.component.html",
  styleUrls: ["./base-rate-column-row.component.scss"]
})
export class LabEqBaseRateColumnRowComponent {
  @Input("row") set setBaseRateColumnRow(value: BaseRateColumnRow) {
    if (value) {
      this.baseRateColumnRow = value;
    }
  }

  @Input("allRows") set setAllBaseRateColumnRows(value: BaseRateColumnRow[]) {
    if (value) {
      this.allBaseRateColumnRows = value;
    }
  }

  // tslint:disable-next-line: no-output-on-prefix
  @Output() rowUpdated = new EventEmitter<{ row: BaseRateColumnRow, fieldName: string, oldValue: string}>();
  @Output() rowDeleted = new EventEmitter<{ row: BaseRateColumnRow}>();

  baseRateColumnRow: BaseRateColumnRow = new BaseRateColumnRow(new BaseRateColumn());
  allBaseRateColumnRows: BaseRateColumnRow[] = [];
  rowlabelTemplate: string;
  readonly nameInputIdPrefix = "base-rate-column-row-name-";
  readonly bodyDivIdPrefix = "base-rate-column-row-body-";
  
  constructor(public transloco: TranslocoService) {
    this.rowlabelTemplate = this.transloco.translate("fieldDisplayNames.labEqRateTable.baseRate");
  }

  rowLabel(baseRateColumnRow: BaseRateColumnRow): string {
    let index = this.allBaseRateColumnRows.indexOf(baseRateColumnRow);
    if (index < 0)
      index = 0;  
    else 
      index++;

    let label = this.rowlabelTemplate.replace("[[index]]", index.toString());
    label += " - " + this.baseRateColumnRow.name;
    return label;
  }

  trashClicked() {
    if (this.rowDeleted)
      this.rowDeleted.emit({ row: this.baseRateColumnRow});
  }

  changedName() {
    const newName = this.baseRateColumnRow.nameLogic.value.trim();
    const oldValue = this.baseRateColumnRow.name;
    const dupName = this.allBaseRateColumnRows.firstOrDefault((bcr) => bcr != this.baseRateColumnRow && bcr.name.toLowerCase() == newName.toLowerCase());
    if (oldValue !== newName) {
    if (this.rowUpdated)
      this.rowUpdated.emit({ row: this.baseRateColumnRow, fieldName: FieldPath.nameof<BaseRateColumnRow>("name"), oldValue: oldValue });

    if (this.baseRateColumnRow.nameLogic.value !== newName)
      this.baseRateColumnRow.nameLogic.value = newName;
    }

    if(oldValue === newName && dupName)
    {
      this.baseRateColumnRow.nameLogic.errorCode = "nameAlreadyExists2";
    }
    
  }
/*
  expandOrCollapseRow() {
    this.baseRateColumnRow.isExpanded = !this.baseRateColumnRow.isExpanded;

      setTimeout(() => {
         const divRow = document.getElementById(this.bodyDivIdPrefix + this.baseRateColumnRow.id)
         if (divRow) {
           divRow.scrollIntoView();
         }
      }, 0);
     
  }

  onExpandOrCollapseRowKeypress(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Space) {
      event.stopPropagation();
      event.preventDefault();
    }
  }
*/
}
