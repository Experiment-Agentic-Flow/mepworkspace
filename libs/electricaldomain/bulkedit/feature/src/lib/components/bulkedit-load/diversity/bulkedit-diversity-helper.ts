import { BulkEditColumnOptions } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { LOAD_COLUMNS } from '../bulkedit-load.constants';
/**
 * Returns the BulkEditColumnOptions for the isDuty column in the Bulk Edit Load grid.
 * @param caption The translated caption for the column header.
 * @param dutyText The translated display text for the "Duty" option.
 * @param standbyText The translated display text for the "Standby" option.
 */
export function getIsDutyColumn(caption: string, dutyText: string, standbyText: string): BulkEditColumnOptions {
  return {
    dataField: LOAD_COLUMNS.isDuty,
    caption,
    cssClass: 'narrow-column-header',
    allowEditing: true,
    width: 90,
    minWidth: 70,
    lookup: {
      dataSource: [
        { value: true, text: dutyText },
        { value: false, text: standbyText },
      ],
      valueExpr: 'value',
      displayExpr: 'text',
    },
  };
}

/**
 * Returns the BulkEditColumnOptions for the diversityFactor column in the Bulk Edit Load grid.
 * @param caption The translated caption for the column header.
 */
export function getDiversityFactorColumn(caption: string): BulkEditColumnOptions {
  return {
    dataField: LOAD_COLUMNS.diversityFactor,
    caption,
    dataType: 'number',
    allowEditing: true,
    width: 120,
    minWidth: 100,
  };
}
