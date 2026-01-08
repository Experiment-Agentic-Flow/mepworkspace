import { inject, Injectable } from '@angular/core';
import { TypicalContextMenuComponent } from '@hcworkspace/hcui/typicals/feature';
import { MepGridContextMenu, MepGridContextMenuBaseAction } from '@hcworkspace/shared/user-interface/mep-grid';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService } from '@jsverse/transloco';
import { TakeoffAuditTrailGridToolbarHelperService } from '../helpers/takeoff-audit-trail-grid-toolbar-helper.service';

export type TakeoffContextMenuAction =
  | MepGridContextMenuBaseAction
  | 'replace'
  | 'changeBreakdowns'
  | 'duplicate'
  | 'link'
  | 'unlink'
  | 'addToTypical';

@Injectable()
export class TakeoffAuditTrailGridContextMenuDefinition {
  private readonly translocoService = inject(TranslocoService);
  private readonly toolbarHelper = inject(TakeoffAuditTrailGridToolbarHelperService);

  getContextMenuDefinition(
    selectedRows: EstimateLineItem[],
    hasGraphicalTakeoff: boolean,
    hasTypicalFeature: boolean
  ): MepGridContextMenu<TakeoffContextMenuAction>[] {
    const menuItems = [this.edit(selectedRows), this.duplicate(selectedRows), this.replace(selectedRows)];

    const linkVisible = this.toolbarHelper.isLinkButtonVisible(selectedRows, hasGraphicalTakeoff);
    const unlinkVisible = this.toolbarHelper.isUnlinkButtonVisible(selectedRows, hasGraphicalTakeoff);

    if (linkVisible) {
      menuItems.push(this.link(selectedRows));
    }

    if (unlinkVisible) {
      menuItems.push(this.unlink(selectedRows));
    }

    menuItems.push(this.separator(), this.changeBreakdowns(selectedRows));

    if (hasTypicalFeature) {
      menuItems.push(this.addToTypical(selectedRows));
    }

    menuItems.push(this.separator(), this.delete(selectedRows));

    return menuItems;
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

  private link(selectedRows: EstimateLineItem[]): MepGridContextMenu<TakeoffContextMenuAction> {
    return {
      id: 'menuLink',
      text: this.translocoService.translate('estimateTakeoffFeature.link'),
      action: 'link',
      items: [],
      disabled: this.toolbarHelper.isLinkButtonDisabled(selectedRows),
    };
  }

  private unlink(selectedRows: EstimateLineItem[]): MepGridContextMenu<TakeoffContextMenuAction> {
    return {
      id: 'menuUnlink',
      text: this.translocoService.translate('estimateTakeoffFeature.unlink'),
      action: 'unlink',
      items: [],
      disabled: this.toolbarHelper.isUnlinkButtonDisabled(selectedRows),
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

  private addToTypical(selectedRows: EstimateLineItem[]): MepGridContextMenu<TakeoffContextMenuAction> {
    return {
      id: 'menuAddToTypical',
      text: this.translocoService.translate('estimateTakeoffFeature.typicalItemsGrid.contextMenuText'),
      action: 'addToTypical',
      items: [this.typicalCustomComponent(selectedRows)],
      disabled: !this.toolbarHelper.canAddToTypical(selectedRows),
    };
  }

  private typicalCustomComponent(selectedRows: EstimateLineItem[]): MepGridContextMenu<TakeoffContextMenuAction> {
    const itemIds = selectedRows.map((row) => row.id);

    return {
      id: 'typicalCustomComponent',
      text: '', // Not used when customComponent is present
      action: 'addToTypical',
      items: [],
      disabled: false,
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

