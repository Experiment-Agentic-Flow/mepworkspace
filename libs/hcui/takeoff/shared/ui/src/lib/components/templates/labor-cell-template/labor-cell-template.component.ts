import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, Input, Signal } from '@angular/core';
import {
  amberCellNotificationOption,
  BaseCellTemplateComponent,
  createMEPCellNotification,
  MEPExtensionMethods,
  SharedUserInterfaceMepGridNotificationsModule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { Column } from 'devextreme/ui/data_grid';
import { TranslocoService } from '@jsverse/transloco';
import { DxTemplateModule } from 'devextreme-angular';
import { featureScopeName } from '../../../transloco.scope';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-labor-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'laborCellTemplate'"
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
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule, DxTemplateModule, SharedUserInterfaceMepGridNotificationsModule],
})
export class LaborCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  private readonly featureFlagsApi = inject(FeatureFlagsApi);
  private readonly isDesignationsEditPriceLaborEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    'TruEst_Designations_EditPriceLabor'
  );

  constructor(private translocoService: TranslocoService) {
    super();
  }

  getCellTooltip = (cell: { data?: any; column?: Column; text?: string }) => {
    if (!cell?.column || cell.column.dataField !== 'labor') {
      return cell.text;
    }

    if (
      cell.data.isDesignation &&
      this.isDesignationsEditPriceLaborEnabled() &&
      cell.data.assemblyType !== AssemblyType.Count
    ) {
      return this.translocoService.translateObject(`${featureScopeName}.notifications.laborReadOnlyTooltip`);
    }

    return cell.text;
  };

  showCellNotification = (cell: { data?: any; column?: Column }) => {
    if (cell.column.dataField === 'labor') {
      // Skip notifications for designation items in specific fields
      if (
        cell.data?.isDesignation &&
        (!this.isDesignationsEditPriceLaborEnabled() || cell.data.assemblyType !== AssemblyType.Count)
      )
        return;
      if (cell.data.laborManuallyChanged) {
        return this.showLaborCellNotification();
      }
      return this.showMissingValueCellNotification(cell);
    }
  };

  private showMissingValueCellNotification(cell) {
    const notification = amberCellNotificationOption();
    notification.notificationCssClass = 'notification';
    notification.tooltip = this.translocoService.translateObject(
      `${featureScopeName}.notifications.missingLaborTooltip`
    );
    notification.visible = !(cell.data[cell.column.dataField] > 0);
    return notification;
  }

  private showLaborCellNotification() {
    return createMEPCellNotification({
      iconMode: 'image',
      iconImageUrl: './assets/images/user-icon.svg',
      tooltip: this.translocoService.translateObject(`${featureScopeName}.notifications.laborUserIconTooltip`),
      visible: true,
    });
  }
}
