import { BulkEditColumnOptions } from "@hcworkspace/electricaldomain/bulkedit/data-access";
import { AllowanceType, CableLength } from "@hcworkspace/electricaldomain/cable/data-access";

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
  if (!rowData.cableLength) {
      return '';
    }
    let displayText = '';
  
    const cableLength = rowData.cableLength as CableLength;
    
    if(cableLength.shouldOverrideDesignAllowance) {
      displayText = `${cableLength.overrideDesignAllowance} ${cableLength.overrideDesignAllowanceType === AllowanceType.Percentage ? '%' : 'm'}`;
    }
    
    return displayText;
}

export function resolveTotalLengthDisplayText(rowData: any): string {
  if (!rowData.cableLength) {
      return '';
    }
    let displayText = '';
  
    const cableLength = rowData.cableLength as CableLength;
    
    if(cableLength.shouldOverrideDesignAllowance) {
      if(cableLength.overrideDesignAllowanceType === AllowanceType.Percentage) {
        const designAllowance = (cableLength.length * cableLength.overrideDesignAllowance) / 100;
        displayText = `${cableLength.length + designAllowance}`;
      } else {
        displayText = `${cableLength.length + cableLength.overrideDesignAllowance}`;
      }
    } else {
      displayText = `${cableLength.length}`;
    }
    
    return displayText;
}

