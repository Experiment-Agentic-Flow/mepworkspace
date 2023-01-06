import { Component, Input, Output, EventEmitter } from "@angular/core";
import { TranslocoService } from "@ngneat/transloco";
import { UserRateColumnRow } from "../../containers/labeqratetable/labeqratetable.component";
import { FieldPath } from "@hcworkspace/ecui/utils-common";
import { KeyboardEventKey } from "@hcworkspace/ecui/ui-common";
import { UserRateColumn } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";

@Component({
  selector: "twineworkspace-labeq-user-rate-column-row",
  templateUrl: "./user-rate-column-row.component.html",
  styleUrls: ["./user-rate-column-row.component.scss"]
})
export class LabEqUserRateColumnRowComponent {
  @Input("row") set setUserRateColumnRow(value: UserRateColumnRow) {
    if (value) {
      this.userRateColumnRow = value;
    }
  }

  @Input("allRows") set setAllUserRateColumnRows(value: UserRateColumnRow[]) {
    if (value) {
      this.allUserRateColumnRows = value;
    }
  }

  // tslint:disable-next-line: no-output-on-prefix
  @Output() rowUpdated = new EventEmitter<{ row: UserRateColumnRow, fieldName: string}>();
  @Output() rowDeleted = new EventEmitter<{ row: UserRateColumnRow}>();

  userRateColumnRow: UserRateColumnRow = new UserRateColumnRow(new UserRateColumn());
  allUserRateColumnRows: UserRateColumnRow[] = [];
  rowlabelTemplate: string;
  readonly nameInputIdPrefix = "user-rate-column-row-name-";
  readonly bodyDivIdPrefix = "user-rate-column-row-body-";
  
  constructor(public transloco: TranslocoService) {
    this.rowlabelTemplate = this.transloco.translate("fieldDisplayNames.labEqRateTable.userRate");
  }

  rowLabel(userRateColumnRow: UserRateColumnRow): string {
    let index = this.allUserRateColumnRows.indexOf(userRateColumnRow);
    if (index < 0)
      index = 0;
    else 
      index++;

    let label = this.rowlabelTemplate.replace("[[index]]", index.toString());
    label += " - " + this.userRateColumnRow.name;
    return label;
  }

  trashClicked() {
    if (this.rowDeleted)
      this.rowDeleted.emit({ row: this.userRateColumnRow});
  }

  changedName() {
    const newName = this.userRateColumnRow.nameLogic.value.trim();
    if (this.userRateColumnRow.name !== newName) {
      this.userRateColumnRow.name = newName;
      if (this.rowUpdated)
        this.rowUpdated.emit({row: this.userRateColumnRow, fieldName: FieldPath.nameof<UserRateColumnRow>("name")});
      
      // if the name got trimmed, put the trimmed value back
      if (this.userRateColumnRow.nameLogic.value !== newName)
        this.userRateColumnRow.nameLogic.value = newName;
    }
  }

  expandOrCollapseRow() {
    this.userRateColumnRow.isExpanded = !this.userRateColumnRow.isExpanded;

      setTimeout(() => {
         const divRow = document.getElementById(this.bodyDivIdPrefix + this.userRateColumnRow.id)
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
}
