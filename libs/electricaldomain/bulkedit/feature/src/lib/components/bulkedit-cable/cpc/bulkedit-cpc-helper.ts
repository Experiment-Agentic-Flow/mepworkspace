import { BulkEditColumnOptions, DisplayableCpc } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { Cpc } from '@hcworkspace/electricaldomain/cable/data-access';
import { TranslocoService } from '@jsverse/transloco';

export function getCpcColumn(translocoService: TranslocoService): BulkEditColumnOptions {
  return {
    dataField: 'cpc',
    caption: translocoService.translate('bulkedit.cable.cpc.cpc'),
    cssClass: 'column-header',
    allowEditing: true,
    width: 200,
    minWidth: 150,
    calculateDisplayValue: (rowData: any) => resolveCpcDisplayText(rowData, translocoService),
    editCellTemplate: 'cpcCellTemplate',
  };
}

export function resolveCpcDisplayText(rowData: any, translocoService: TranslocoService): string {
  if (!rowData.cpc) {
    return '';
  }
  let displayText = '';

  const cpcValue = rowData.cpc as Cpc;
  const cpcDisplayName = rowData.cpcDisplayName as DisplayableCpc;

  if (cpcValue.separateConductor?.isUsed) {
    displayText += translocoService.translate('bulkedit.cable.cpc.separate');
    if (cpcValue.separateConductor?.isAuto) {
      const autoLabel = translocoService.translate('bulkedit.common.auto');
      const calculatedSize = rowData.calculatedSeparateCpcSizeDisplay as string | null | undefined;
      displayText += calculatedSize
        ? ` (${autoLabel} ${calculatedSize})`
        : ` (${autoLabel})`;
    } else {
        const sizeValue = cpcDisplayName?.separateConductorSizeDisplayName;
      if (sizeValue) {
        displayText += ` (${sizeValue})`;
      }
    }
  }

  if (cpcValue.integralConductor?.isUsed) {
    displayText += translocoService.translate('bulkedit.cable.cpc.integral');
  }

  if (cpcValue.armouredConductor?.isUsed) {
    displayText += `, ${translocoService.translate('bulkedit.cable.cpc.armoured')}`;
  }

  if (cpcValue.earthConductor?.isUsed) {
    displayText += `, ${translocoService.translate('bulkedit.cable.cpc.earth')}`;
  }

  if (cpcValue.sheathedConductor?.isUsed) {
    displayText += `, ${translocoService.translate('bulkedit.cable.cpc.sheathed')}`;
  }

  if (cpcValue.metallicTrunking?.isUsed) {
    displayText += `, ${translocoService.translate('bulkedit.cable.cpc.metallicTrunking')}`;
  }

  if (cpcValue.metallicConduit?.isUsed) {
    displayText += `, ${translocoService.translate('bulkedit.cable.cpc.metallicConduit')}`;
  }

  return displayText.replace(/^, /, ''); // Remove leading comma if present
}
