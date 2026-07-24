import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, Input, Signal } from '@angular/core';
import {
  amberCellNotificationOption,
  BaseCellTemplateComponent,
  createMEPCellNotification,
  MEPExtensionMethods,
  SharedUserInterfaceMepGridNotificationsModule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { DxTemplateModule } from 'devextreme-angular';
import { featureScopeFactory, featureScopeName } from '../../../transloco.scope';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';
import dxDataGrid, { Column } from 'devextreme/ui/data_grid';

@Component({
  selector: 'mep-net-price-cell-template',
  template: `
    <ng-container *transloco="let t; prefix: 'takeoffSharedUi'">
      <div
        *dxTemplate="let cell of 'netPriceCellTemplate'"
        [attr.data-test-row]="cell.rowIndex"
        [attr.data-test-field]="cell.column.dataField"
        [title]="getCellTooltip(cell)"
        [ngClass]="{
          'cell-value-manually-changed': isCellManuallyChanged(cell),
        }"
        mepCellNotification
        [notificationOption]="showCellNotification(cell)"
      >
        {{ cell.text }}
      </div>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  imports: [CommonModule, DxTemplateModule, TranslocoModule, SharedUserInterfaceMepGridNotificationsModule],
})
export class NetPriceCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  private readonly featureFlagsApi = inject(FeatureFlagsApi);
  private readonly isDesignationsEditPriceLaborEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    'TruEst_Designations_EditPriceLabor'
  );

  constructor(private translocoService: TranslocoService) {
    super();
  }

  override isCellManuallyChanged(cell: { data?: any; component?: dxDataGrid; column?: Column }) {
    return cell.data.priceOrigin === PriceOrigin.EstimatePriced;
  }

  getCellTooltip = (cell: { data?: any; column?: Column; text?: string }) => {
    if (!cell?.column || cell.column.dataField !== 'netPrice') {
      return cell.text;
    }

    if (
      cell.data.isDesignation &&
      this.isDesignationsEditPriceLaborEnabled() &&
      cell.data.assemblyType !== AssemblyType.Count
    ) {
      return this.translocoService.translateObject(`${featureScopeName}.notifications.netPriceReadOnlyTooltip`);
    }

    return cell.text;
  };

  showCellNotification = (cell: { data?: any; column?: Column }) => {
    if (!cell?.column || cell.column.dataField !== 'netPrice') {
      return;
    }

    if (
      cell.data.priceOrigin === PriceOrigin.EstimatePriced ||
      cell.data.priceOrigin === PriceOrigin.EstimateDiscounted
    ) {
      return this.createUserModifiedNetPriceNotification();
    }

    if (cell.data?.priceOrigin === PriceOrigin.SupplierPriced) {
      return this.createSupplierPricedCellNotification();
    }

    if (!(cell.data[cell.column.dataField] > 0)) {
      return this.createMissingValueCellNotification();
    }

    return;
  };

  private createMissingValueCellNotification() {
    const notification = amberCellNotificationOption();
    notification.tooltip = this.translocoService.translateObject(
      `${featureScopeName}.notifications.missingPriceTooltip`
    );
    notification.visible = true;
    return notification;
  }

  private createSupplierPricedCellNotification() {
    return createMEPCellNotification({
      iconMode: 'image',
      iconImageUrl: './assets/images/truck.svg',
      tooltip: this.translocoService.translateObject(`${featureScopeName}.notifications.supplierPriceTooltip`),
      visible: true,
    });
  }

  private createUserModifiedNetPriceNotification() {
    return createMEPCellNotification({
      iconMode: 'image',
      iconImageUrl: './assets/images/user-icon.svg',
      tooltip: this.translocoService.translateObject(`${featureScopeName}.notifications.netPriceUserIconTooltip`),
      visible: true,
    });
  }
}
