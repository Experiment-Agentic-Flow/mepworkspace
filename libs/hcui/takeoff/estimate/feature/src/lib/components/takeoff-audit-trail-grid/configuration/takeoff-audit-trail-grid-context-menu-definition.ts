import { Injectable } from '@angular/core';
import { MepGridContextMenu } from '@hcworkspace/shared/user-interface/mep-grid';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService } from '@jsverse/transloco';
import { TakeoffAuditTrailGridToolbarHelperService } from '../helpers/takeoff-audit-trail-grid-toolbar-helper.service';

export type ContextMenuAction = 'delete' | 'edit';

@Injectable()
export class TakeoffAuditTrailGridContextMenuDefinition {
  constructor(
    private translocoService: TranslocoService,
    private toolbarHelper: TakeoffAuditTrailGridToolbarHelperService
  ) {}

  getContextMenuDefinition(selectedRows: EstimateLineItem[]): MepGridContextMenu[] {
    return [this.edit(selectedRows), this.delete(selectedRows)];
  }

  private edit(selectedRows: EstimateLineItem[]): MepGridContextMenu {
    return {
      id: 'menuEdit',
      text: this.translocoService.translate('edit'),
      action: 'edit',
      items: [],
      disabled: this.toolbarHelper.isEditButtonDisabled(selectedRows),
    };
  }

  private delete(selectedRows: EstimateLineItem[]): MepGridContextMenu {
    return {
      id: 'menuDelete',
      text: this.translocoService.translate('estimateTakeoffFeature.deleteMultipleButtonTooltip'),
      action: 'delete',
      items: [],
      disabled: selectedRows.length <= 0,
    };
  }
}
