import { ChangeDetectionStrategy, Component } from "@angular/core";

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
        id="alternateIcon"
        *ngIf="cell.data.isAlternate"
        [attr.data-test-field] = "alternateIcon"
        src="assets/shared/images/alternate-item.svg"
        (mouseenter)="onMouseEnter(cell)"
        (mouseleave)="onMouseLeave(cell)"
      />

      {{ cell.data.itemDescription }}
    </div>

    <mep-alternate-dialog
      *ngIf="cell.data.isAlternate && cell.data.dialogVisible"
      [isDialogVisible]="cell.data.dialogVisible"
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
  onMouseEnter(cell: any): void {
    cell.data.dialogVisible = true;
  }

  onMouseLeave(cell: any): void {
    cell.data.dialogVisible = false;
  }
 }
