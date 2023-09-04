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
    <div class="cell-container">
      <img
        *ngIf="cell.data.isAlternate"
        [attr.data-test-field] = "alternateIcon"
        src="assets/shared/images/alternate-item.svg"
        (mouseenter)="onMouseEnter()"
        (mouseleave)="onMouseLeave()"
      />

      {{ cell.data.itemDescription }}
    </div>

    <mep-alternate-dialog
        *ngIf="cell.data.isAlternate"
        [isDialogVisible]="isDialogVisible"
        [alternateItem]="cell.data">
      </mep-alternate-dialog>

  </div>
  `,
   styles: [`
    .cell-container {
      display: flex;
      align-items: center;
      width: 100%;
      gap: 10px;
    }
 `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ItemDescriptionCellTemplateComponent {
  isDialogVisible: boolean = false;

  onMouseEnter(): void {
    this.isDialogVisible = true;
  }

  onMouseLeave(): void {
    this.isDialogVisible = false;
  }
 }
