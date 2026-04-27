import { BulkEditColumnOptions } from "@hcworkspace/electricaldomain/bulkedit/data-access";
//import { BulkEditApplyService, BulkEditFacade, BulkEditFilterProviderService, BulkEditGridOptions, DisplayableComplianceRules, DisplayableViewCable, ViewCablePatch } from '@hcworkspace/electricaldomain/bulkedit/data-access';

export function getCpcColumn() : BulkEditColumnOptions {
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
  return rowData.cpc;
}