import { BulkEditColumnOptions, NumberValidation } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { validateNumber } from '../../common/helper';
import { LOAD_COLUMNS } from '../bulkedit-load.constants';

/**
 * Helper function to generate the BulkEditColumnOptions for the Design Current column.
 * @param textContent The text content to be displayed for the column header.
 * @param title The title to be displayed for the column header.
 * @param translocoService The Transloco service used to translate validation error messages
 * @return BulkEditColumnOptions configured for the Design Current column.
 */
export function getDesignCurrentColumn(textContent: string, title: string, translocoService: TranslocoService): BulkEditColumnOptions {
  return {
    dataField: LOAD_COLUMNS.designCurrent,
    headerCellTemplate: (container) => {
      container.textContent = textContent;
      container.title = title;
    },
    cssClass: 'column-header',
    dataType: 'number',
    allowEditing: true,
    width: 150,
    minWidth: 130,
    validationRules: [
      {
        type: 'custom',
        validationCallback: (options: { data: any; value: any; rule: any }) => {
          const validation = options.data?.designCurrentValidation as NumberValidation | null;
          return validateNumber(options.value, validation, textContent, options.rule, translocoService);
        }
      },
    ],
  };
}

/**
 * Helper function to generate the BulkEditColumnOptions for the True Power column (read-only).
 * @param textContent The text content to be displayed for the column header.
 * @return BulkEditColumnOptions configured for the True Power column.
 */
export function getTruePowerColumn(textContent: string): BulkEditColumnOptions {
  return {
    dataField: LOAD_COLUMNS.truePower,
    caption: textContent,
    cssClass: 'column-header readonly-column-header',
    dataType: 'string',
    allowEditing: false,
    width: 150,
    minWidth: 130,
  };
}

/**
 * Helper function to generate the BulkEditColumnOptions for the Power Factor column.
 * @param textContent The text content to be displayed for the column header.
 * @param translocoService The Transloco service used to translate validation error messages
 * @return BulkEditColumnOptions configured for the Power Factor column.
 */
export function getPowerFactorColumn(textContent: string, translocoService: TranslocoService): BulkEditColumnOptions {
  return {
    dataField: LOAD_COLUMNS.powerFactor,
    caption: textContent,
    cssClass: 'column-header',
    dataType: 'number',
    allowEditing: true,
    width: 110,
    minWidth: 90,
    validationRules: [
      {
        type: 'custom',
        validationCallback: (options: { data: any; value: any; rule: any }) => {
          const validation = options.data?.powerFactorValidation as NumberValidation | null;
          return validateNumber(options.value, validation, textContent, options.rule, translocoService);
        }
      },
    ],
  };
}

/**
 * Helper function to generate the BulkEditColumnOptions for the Third Harmonic column.
 * @param textContent The text content to be displayed for the column header.
 * @param translocoService The Transloco service used to translate validation error messages
 * @return BulkEditColumnOptions configured for the Third Harmonic column.
 */
export function getThirdHarmonicColumn(textContent: string, translocoService: TranslocoService): BulkEditColumnOptions {
  return {
    dataField: LOAD_COLUMNS.thirdHarmonic,
    caption: textContent,
    cssClass: 'column-header',
    dataType: 'number',
    allowEditing: true,
    width: 140,
    minWidth: 120,
    validationRules: [
      {
        type: 'custom',
        validationCallback: (options: { data: any; value: any; rule: any }) => {
          const validation = options.data?.thirdHarmonicValidation as NumberValidation | null;
          return validateNumber(options.value, validation, textContent, options.rule, translocoService);
        }
      },
    ],
  };
}
