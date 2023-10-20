import { ChangeDetectionStrategy, Component } from "@angular/core";

@Component({
  selector: 'mep-item-description-cell-template',
  template: `
  <div
    *dxTemplate="let cell of 'itemDescriptionCellTemplate'"
    [attr.data-test-row]="cell.rowIndex"
    [attr.data-test-field]="cell.column.dataField"
    class="item-description-cell"
  >
    <div *transloco="let t; read: 'procurementProjects'">
      <div class="cell-container">
        <img
          id="alternateIcon"
          *ngIf="cell.data.isAlternate"
          [attr.data-test-field] = "alternateIcon"
          src="assets/shared/images/alternate-item.svg"
          (mouseenter)="onMouseEnter(cell)"
          (mouseleave)="onMouseLeave(cell)"
        />

        {{ cell.data.description }}
      </div>

      <mep-alternate-dialog
        id="alternateDialog"
        *ngIf="cell.data.dialogVisible"
        [title]="t('dialogTitle')"
        [itemDetails]="cell.data.originalItem">
      </mep-alternate-dialog>
    </div>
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
