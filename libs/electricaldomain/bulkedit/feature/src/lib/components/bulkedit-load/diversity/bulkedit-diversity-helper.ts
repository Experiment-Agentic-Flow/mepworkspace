import { BulkEditColumnOptions, NumberValidation } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { validateNumber } from '../../common/helper';
import { LOAD_COLUMNS } from '../bulkedit-load.constants';

/**
 * Returns the BulkEditColumnOptions for the isDuty column in the Bulk Edit Load grid.
 * @param textContent The translated text content for the column header.
 * @param dutyText The translated display text for the "Duty" option.
 * @param standbyText The translated display text for the "Standby" option.
 */
export function getIsDutyColumn(textContent: string, dutyText: string, standbyText: string): BulkEditColumnOptions {
  return {
    dataField: LOAD_COLUMNS.isDuty,
    caption: textContent,
    cssClass: 'column-header',
    allowEditing: true,
    width: 120,
    minWidth: 100,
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
 *
 * When isDuty is true (Duty mode), the column is editable and shows the user-entered diversity factor.
 * When isDuty is false (Standby mode), the column is read-only and shows the calculated diversity factor
 * from the backend options. Read-only styling is applied dynamically in onCellPrepared based on row data.
 *
 * @param textContent The translated text content for the column header.
 * @param translocoService The Transloco service used to translate validation error messages
 */
export function getDiversityFactorColumn(
  textContent: string,
  translocoService: TranslocoService
): BulkEditColumnOptions {
  return {
    dataField: LOAD_COLUMNS.diversityFactor,
    caption: textContent,
    cssClass: 'column-header',
    dataType: 'number',
    allowEditing: true,
    width: 120,
    minWidth: 100,
    validationRules: [
      {
        type: 'custom',
        validationCallback: (options: { data: any; value: any; rule: any }) => {
          if (!options.data?.isDuty) return true;
          const validation = options.data?.diversityFactorValidation as NumberValidation | null;
          return validateNumber(options.value, validation, textContent, options.rule, translocoService);
        },
      },
    ],
  };
}
