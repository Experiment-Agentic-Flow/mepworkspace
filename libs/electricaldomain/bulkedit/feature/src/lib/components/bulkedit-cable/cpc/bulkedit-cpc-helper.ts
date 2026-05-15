import { BulkEditCableRowOptions, BulkEditColumnOptions, DisplayableCpc } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { cpc, Cpc, CpcOptions } from '@hcworkspace/electricaldomain/cable/data-access';
//import { BulkEditApplyService, BulkEditFacade, BulkEditFilterProviderService, BulkEditGridOptions, DisplayableComplianceRules, DisplayableViewCable, ViewCablePatch } from '@hcworkspace/electricaldomain/bulkedit/data-access';

export function getCpcColumn(): BulkEditColumnOptions {
  return {
    dataField: 'cpc',
    caption: 'Cpc',
    allowEditing: true,
    width: 200,
    minWidth: 150,
    calculateDisplayValue: (rowData: any) => resolveCpcDisplayText(rowData),
    editCellTemplate: 'cpcCellTemplate',
  };
}

export function resolveCpcDisplayText(rowData: any): string {
  if (!rowData.cpc) {
    return '';
  }
  let displayText = '';

  const cpcValue = rowData.cpc as Cpc;
  const cpcDisplayName = rowData.cpcDisplayName as DisplayableCpc;

  if (cpcValue.separateConductor?.isUsed) {
    displayText += 'Separate';
    if (cpcValue.separateConductor?.isAuto) {
      displayText += ' (Auto)';
    } else {
        const sizeValue = cpcDisplayName?.separateConductorSizeDisplayName;
      if (sizeValue) {
        displayText += ` (${sizeValue})`;
      }
    }
  }

  if (cpcValue.integralConductor?.isUsed) {
    displayText += 'Integral';
  }

  if (cpcValue.armouredConductor?.isUsed) {
    displayText += ', Armoured';
  }

  if (cpcValue.earthConductor?.isUsed) {
    displayText += ', Earth';
  }

  if (cpcValue.sheathedConductor?.isUsed) {
    displayText += ', Sheathed';
  }

  if (cpcValue.metallicTrunking?.isUsed) {
    displayText += ', Metallic Trunking';
  }

  if (cpcValue.metallicConduit?.isUsed) {
    displayText += ', Metallic Conduit';
  }

  return displayText.replace(/^, /, ''); // Remove leading comma if present
}
