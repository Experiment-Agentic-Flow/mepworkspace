import { BulkEditColumnOptions, DesignAllowance } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { AllowanceType } from '@hcworkspace/electricaldomain/cable/data-access';
import { TranslocoService } from '@jsverse/transloco';

export function getDesignAllowanceColumn(translocoService: TranslocoService): BulkEditColumnOptions {
  return {
    dataField: 'designAllowance',
    caption: translocoService.translate('bulkedit.cable.designAllowance.label'),
    cssClass: 'column-header',
    allowEditing: true,
    width: 100,
    minWidth: 70,
    calculateDisplayValue: (rowData: any) => resolveDesignAllowanceDisplayText(rowData),
    editCellTemplate: 'designAllowanceCellTemplate',
  };
}

export function getTotalLengthColumn(translocoService: TranslocoService): BulkEditColumnOptions {
  return {
    dataField: 'totalLength',
    caption: translocoService.translate('bulkedit.cable.designAllowance.totalLength'),
    allowEditing: false,
    cssClass: 'column-header readonly-column-header',
    dataType: 'number',
    width: 100,
    minWidth: 70,
    calculateFilterExpression: (filterValue: any, selectedFilterOperation: string | null): any => {
      if (filterValue == null || filterValue === '') return null;
      if (selectedFilterOperation === 'between') {
        const [from, to] = Array.isArray(filterValue) ? filterValue : [filterValue, filterValue];
        return (rowData: any) => {
          const v = parseTotalLength(rowData);
          return v != null && v >= from && v <= to;
        };
      }
      return (rowData: any) => {
        const v = parseTotalLength(rowData);
        if (v == null) return false;
        switch (selectedFilterOperation) {
          case '<': return v < filterValue;
          case '<=': return v <= filterValue;
          case '>': return v > filterValue;
          case '>=': return v >= filterValue;
          case '<>': return v !== filterValue;
          default: return v === filterValue;
        }
      };
    },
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
  const v = parseTotalLength(rowData);
  return v != null ? `${v}` : '';
}

function parseTotalLength(rowData: any): number | null {
  if (!rowData.designAllowance || !rowData.length) {
    return null;
  }

  const designAllowance = rowData.designAllowance as DesignAllowance;

  if (designAllowance.shouldOverrideDesignAllowance) {
    if (designAllowance.overrideDesignAllowanceType === AllowanceType.Percentage) {
      return rowData.length + (rowData.length * designAllowance.overrideDesignAllowance) / 100;
    }
    return rowData.length + designAllowance.overrideDesignAllowance;
  }

  return rowData.length;
}
