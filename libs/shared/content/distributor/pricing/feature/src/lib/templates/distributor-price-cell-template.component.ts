import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'distributorPriceTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.caption"
      [style.backgroundColor]="'white'"
      class="distributor-cell"
      [ngClass]="getDistributorIsClickableAndSelected(cell.column.dataField, cell.data.distributors)"
      mepCellNotification
      [notificationOption]="showCellNotification(cell)"
    >
      {{
        getDistributorPrice(cell.column.dataField, cell.data.distributors)
          | translocoDecimal: { minimumFractionDigits: 2, maximumFractionDigits: 2 }
      }}
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class DistributorPriceCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  getDistributorPrice(
    distributorId: string,
    distributors: {
      distributorId: string;
      isPriceExists: boolean;
      distributorTotalPrice: number;
    }[]
  ): number {
    const distributor = distributors.find((distributor) => distributor.distributorId === distributorId);
    return distributor?.isPriceExists ? distributor.distributorTotalPrice : null;
  }

  getDistributorIsClickableAndSelected(
    distributorId: string,
    distributors: { distributorId: string; isSelected: boolean; isPriceExists: boolean }[]
  ): string {
    const distributor = distributors.find((distributor) => distributor.distributorId === distributorId);
    let classString = distributor?.isPriceExists ? 'clickable' : '';
    classString = distributor?.isSelected ? classString + ' selected' : classString;
    return classString;
  }
}
