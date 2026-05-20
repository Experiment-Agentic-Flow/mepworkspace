import { BulkEditColumnOptions, DesignAllowance } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { AllowanceType, CableLength } from '@hcworkspace/electricaldomain/cable/data-access';

export function getDesignAllowanceColumn(): BulkEditColumnOptions {
  return {
    dataField: 'designAllowance',
    caption: 'Design Allowance',
    allowEditing: true,
    width: 100,
    minWidth: 70,
    calculateDisplayValue: (rowData: any) => resolveDesignAllowanceDisplayText(rowData),
    editCellTemplate: 'designAllowanceCellTemplate',
  };
}

export function getTotalLengthColumn(): BulkEditColumnOptions {
  return {
    dataField: 'totalLength',
    caption: 'Total Length(m)',
    allowEditing: false,
    cssClass: 'readonly-column',
    dataType: 'number',
    width: 100,
    minWidth: 70,
    calculateDisplayValue: (rowData: any) => resolveTotalLengthDisplayText(rowData),
  };
}

export function resolveDesignAllowanceDisplayText(rowData: any): string {
  if (!rowData.designAllowance) {
    return '';
  }
  let displayText = '';

  const designAllowance = rowData.designAllowance as DesignAllowance;

  if (designAllowance.shouldOverrideDesignAllowance) {
    displayText = `${designAllowance.overrideDesignAllowance} ${designAllowance.overrideDesignAllowanceType === AllowanceType.Percentage ? '%' : 'm'}`;
  }

  return displayText;
}

export function resolveTotalLengthDisplayText(rowData: any): string {
  if (!rowData.designAllowance || !rowData.length ) {
    return '';
  }
  let displayText = '';

  const designAllowance = rowData.designAllowance as DesignAllowance;

  if (designAllowance.shouldOverrideDesignAllowance) {
    if (designAllowance.overrideDesignAllowanceType === AllowanceType.Percentage) {
      const calculatedDesignAllowance = (rowData.length * designAllowance.overrideDesignAllowance) / 100;
      displayText = `${rowData.length + calculatedDesignAllowance}`;
    } else {
      displayText = `${rowData.length + designAllowance.overrideDesignAllowance}`;
    }
  } else {
    displayText = `${rowData.length}`;
  }

  return displayText;
}
