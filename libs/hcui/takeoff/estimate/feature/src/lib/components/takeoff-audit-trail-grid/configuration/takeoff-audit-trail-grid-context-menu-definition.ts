import { Injectable } from '@angular/core';
import { MepGridContextMenu, MepGridContextMenuBaseAction } from '@hcworkspace/shared/user-interface/mep-grid';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService } from '@jsverse/transloco';
import { TakeoffAuditTrailGridToolbarHelperService } from '../helpers/takeoff-audit-trail-grid-toolbar-helper.service';
import { TypicalContextMenuComponent } from '@hcworkspace/hcui/typicals/feature';

export type TakeoffContextMenuAction = MepGridContextMenuBaseAction | 'replace' | 'changeBreakdowns' | 'duplicate' | 'addToTypical' | 'addToExistingTypical';

@Injectable()
export class TakeoffAuditTrailGridContextMenuDefinition {
  constructor(
    private translocoService: TranslocoService,
    private toolbarHelper: TakeoffAuditTrailGridToolbarHelperService
  ) {}

  getContextMenuDefinition(selectedRows: EstimateLineItem[]): MepGridContextMenu<TakeoffContextMenuAction>[] {
    return [
      this.edit(selectedRows),
      this.duplicate(selectedRows),
      this.replace(selectedRows),
      this.separator(),
      this.addToExistingTypical(selectedRows),
      this.changeBreakdowns(selectedRows),
      this.separator(),
      this.delete(selectedRows),
    ];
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

  private replace(selectedRows: EstimateLineItem[]): MepGridContextMenu<TakeoffContextMenuAction> {
    return {
      id: 'menuReplace',
      text: this.translocoService.translate('estimateTakeoffFeature.replace'),
      action: 'replace',
      items: [],
      disabled: this.toolbarHelper.isReplaceButtonDisabled(selectedRows),
    };
  }

  private changeBreakdowns(selectedRows: EstimateLineItem[]): MepGridContextMenu<TakeoffContextMenuAction> {
    return {
      id: 'menuChangeBreakdowns',
      text: this.translocoService.translate('estimateTakeoffFeature.changeWorkBreakdowns.contextMenuText'),
      action: 'changeBreakdowns',
      items: [],
      disabled: this.toolbarHelper.allowChangeWorkBreakdown(selectedRows) !== 'ValidSelectionForChangeWorkBreakdown',
    };
  }

  private delete(selectedRows: EstimateLineItem[]): MepGridContextMenu<TakeoffContextMenuAction> {
    return {
      id: 'menuDelete',
      text: this.translocoService.translate('deleteButton'),
      action: 'delete',
      items: [],
      disabled: selectedRows.length <= 0,
    };
  }

  private addToExistingTypical(selectedRows: EstimateLineItem[]): MepGridContextMenu<TakeoffContextMenuAction> {
    return {
      id: 'menuTypicals',
      text: this.translocoService.translate('estimateTakeoffFeature.typicalItemsGrid.contextMenuText'),
      action: 'delete',
      items: [this.addToTypical(selectedRows)],
      disabled: selectedRows.length <= 0,
    };
  }


  private addToTypical(selectedRows: EstimateLineItem[]): MepGridContextMenu<TakeoffContextMenuAction> {
    const itemIds = selectedRows.map(row => row.id);

    return {
      id: 'menuAddToTypical',
      text: '', // Not used when customComponent is present
      action: 'addToTypical',
      items: [],
      disabled: !this.toolbarHelper.canAddToTypical(selectedRows),
      customComponent: TypicalContextMenuComponent,
      customComponentInputs: {
        itemIdsToAdd: itemIds,
      },
      customComponentOutputs: {
        // Handlers will be set by grid component in onContextMenuPreparing
        typicalSelected: () => {},
        createNewTypical: () => {},
      },
    };
  }

  private separator(): MepGridContextMenu<TakeoffContextMenuAction> {
    return {
      id: 'separator',
      text: '',
      action: null as TakeoffContextMenuAction,
      items: [],
      isSeparator: true,
    };
  }
}
