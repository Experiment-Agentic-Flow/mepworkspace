import { ChangeDetectionStrategy, Component } from "@angular/core";
import { Column } from "devextreme/ui/data_grid";

@Component({
  template: `
  <div
    *dxTemplate="let cell of 'itemDescriptionTemplate'"
    [attr.data-test-row]="cell.rowIndex"
    [attr.data-test-field]="cell.column.caption"
    class="item-description-cell"
  >
    <img
      *ngIf="cell.data.isAlternate"
      [attr.data-test-field] = "alternateIcon"
      src="assets/shared/images/alternate-item.svg"
    />

    {{ cell.data.itemDescription }}

  </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ItemDescriptionCellTemplateComponent { }
