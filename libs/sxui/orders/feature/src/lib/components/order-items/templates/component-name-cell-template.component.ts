import { ChangeDetectionStrategy, Component } from "@angular/core";
import { ItemDetails } from "@hcworkspace/shared/user-interface/mep-alternate-dialog";

@Component({
  selector: 'mep-component-name-cell-template',
  template: `
  <div
    *dxTemplate="let cell of 'componentNameCellTemplate'"
    [attr.data-test-row]="cell.rowIndex"
    [attr.data-test-field]="cell.column.dataField"
    class="component-name-cell"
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

      {{ cell.data.componentName }}
    </div>

    <mep-comparison-item
      id="comparisonDialog"
      *ngIf="cell.data.dialogVisible"
      [alternateItem]="mapToItemDetails(cell.data)"
      [originalItem]="mapToItemDetails(cell.data.originalItem)">
    </mep-comparison-item>
  </div>
  `,
   styles: [`
    .cell-container {
      display: flex;
      align-items: center;
      gap: 10px;
    }
 `],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class ComponentNameCellTemplateComponent {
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
      manufacturer: cell.manufacturerName
    }
  }
 }
