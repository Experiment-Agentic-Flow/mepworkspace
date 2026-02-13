import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ItemDetails } from '@hcworkspace/shared/user-interface/mep-alternate-dialog';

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
          @if (cell.data.isAlternate) {
            <img
              id="alternateIcon"
              [attr.data-test-field]="alternateIcon"
              src="assets/shared/images/alternate-item.svg"
              (mouseenter)="onMouseEnter(cell)"
              (mouseleave)="onMouseLeave(cell)"
            />
          }

          {{ cell.data.description }}
        </div>

        @if (cell.data.dialogVisible) {
          <mep-alternate-dialog
            id="alternateDialog"
            [title]="t('dialogTitle')"
            [itemDetails]="mapToItemDetails(cell.data.originalItem)"
          >
          </mep-alternate-dialog>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .cell-container {
        display: flex;
        align-items: center;
        width: 100%;
        gap: 10px;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class ItemDescriptionCellTemplateComponent {
  onMouseEnter(cell: any): void {
    cell.data.dialogVisible = true;
  }

  onMouseLeave(cell: any): void {
    cell.data.dialogVisible = false;
  }

  mapToItemDetails(cell: any): ItemDetails {
    return {
      catalogNumber: cell.catalogNumber,
      itemDescription: cell.componentName,
      size: cell.size,
      manufacturer: cell.manufacturerName,
    };
  }
}
