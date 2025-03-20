import { ChangeDetectionStrategy, Component, ElementRef, ViewChild } from '@angular/core';

@Component({
  selector: 'mep-item-description-cell-template',
  styleUrls: ['./item-description-cell-template.component.scss'],
  template: `
    <div
      *dxTemplate="let cell of 'itemDescriptionTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      class="item-description-cell"
    >
      <div class="cell-container" *transloco="let t; read: 'distributorPricing'">
        <div class="tooltip-container" #alternateTooltip>
          <img
            id="alternateIcon"
            *ngIf="cell.data.isAlternate"
            [attr.data-test-field]="alternateIcon"
            src="assets/shared/images/alternate-item.svg"
          />

          <dx-tooltip
            [target]="alternateTooltip"
            [showEvent]="'mouseenter'"
            [hideEvent]="'mouseleave'"
            width="auto"
            height="138"
            [wrapperAttr]="{
              class: 'custom-tooltip'
            }">
            <mep-alternate-dialog
              id="alternateDialog"
              [title]="t('dialogTitle')"
              [itemDetails]="cell.data">
            </mep-alternate-dialog>
          </dx-tooltip>
        </div>

        <div class="text-truncate">
          {{ cell.data.itemDescription }}
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class ItemDescriptionCellTemplateComponent {}
