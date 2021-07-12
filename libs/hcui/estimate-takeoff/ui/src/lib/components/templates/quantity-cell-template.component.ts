import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  template: `
    <div *transloco="let t; read: 'estimateTakeoff'">
      <div
        class="quantity-template"
        *dxTemplate="let cell of 'quantityTemplate'"
        [attr.data-test-row]="cell.rowIndex"
        [attr.data-test-field]="cell.column.dataField"
        [title]="cell.text | translocoDecimal: { minimumFractionDigits: 2, maximumFractionDigits: 2 }"
        [ngClass]="{
          'cell-value-manually-changed': isCellManuallyChanged(cell),
          'read-only-cell': !!cell.data.annotationGroupId
        }"
      >
        <ng-container *ngIf="!!cell.data.annotationGroupId; else unlinkedQuantity">
          <div class="row">
            <div
              class="col-auto link-icon-container"
              placement="top"
              container="body"
              ngbTooltip="{{ t('linkedAnnotation') }}"
              tooltipClass="quantity-floating-tooltip"
            >
              <svg-icon class="svg-icon-link" src="/assets/images/link.svg"></svg-icon
              ><svg-icon class="svg-icon-link-filled" src="/assets/images/link-filled.svg"></svg-icon>
            </div>
            <div class="col text-truncate">
              {{ cell.text | translocoDecimal: { minimumFractionDigits: 2, maximumFractionDigits: 2 } }}
            </div>
          </div>
        </ng-container>

        <ng-template #unlinkedQuantity>
          {{ cell.text | translocoDecimal: { minimumFractionDigits: 2, maximumFractionDigits: 2 } }}
        </ng-template>
      </div>
    </div>
  `,
  styleUrls: ['./quantity-cell-template.component.scss'],
})
export class QuantityCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
}
