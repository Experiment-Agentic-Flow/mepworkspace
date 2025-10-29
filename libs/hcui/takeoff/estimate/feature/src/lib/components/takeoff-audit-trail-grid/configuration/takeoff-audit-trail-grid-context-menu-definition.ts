import { Injectable } from '@angular/core';
import { MepGridContextMenu, MepGridContextMenuBaseAction } from '@hcworkspace/shared/user-interface/mep-grid';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService } from '@jsverse/transloco';
import { TakeoffAuditTrailGridToolbarHelperService } from '../helpers/takeoff-audit-trail-grid-toolbar-helper.service';

export type TakeoffContextMenuAction = MepGridContextMenuBaseAction;

@Injectable()
export class TakeoffAuditTrailGridContextMenuDefinition {
  constructor(
    private translocoService: TranslocoService,
    private toolbarHelper: TakeoffAuditTrailGridToolbarHelperService
  ) {}

  getContextMenuDefinition(selectedRows: EstimateLineItem[]): MepGridContextMenu<TakeoffContextMenuAction>[] {
    return [this.edit(selectedRows), this.duplicate(selectedRows), this.delete(selectedRows)];
  }

  private edit(selectedRows: EstimateLineItem[]): MepGridContextMenu<TakeoffContextMenuAction> {
    return {
      id: 'menuEdit',
      text: this.translocoService.translate('edit'),
      action: 'edit',
      items: [],
      disabled: this.toolbarHelper.isEditButtonDisabled(selectedRows),
    };
  }

  private duplicate(selectedRows: EstimateLineItem[]): MepGridContextMenu<TakeoffContextMenuAction> {
    return {
      id: 'menuDuplicate',
      text: this.translocoService.translate('estimateTakeoffFeature.duplicateButtonTooltip'),
      action: 'duplicate',
      items: [],
      disabled: this.toolbarHelper.allowDuplicate(selectedRows) !== 'ValidSelectionForDuplicate',
    };
  }

  private delete(selectedRows: EstimateLineItem[]): MepGridContextMenu<TakeoffContextMenuAction> {
    return {
      id: 'menuDelete',
      text: this.translocoService.translate('estimateTakeoffFeature.deleteMultipleButtonTooltip'),
      action: 'delete',
      items: [],
      disabled: selectedRows.length <= 0,
    };
  }
}
