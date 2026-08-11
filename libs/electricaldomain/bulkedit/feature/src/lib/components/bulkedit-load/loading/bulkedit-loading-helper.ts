import {
  BulkEditColumnOptions,
  DisplayableLoading,
  DisplayableTruePower,
  NumberValidation,
} from '@hcworkspace/electricaldomain/bulkedit/data-access';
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
export function getDesignCurrentColumn(
  textContent: string,
  title: string,
  translocoService: TranslocoService,
  isDesignCurrentValidationInteractive: (rowId: string | number | null | undefined) => boolean
): BulkEditColumnOptions {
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
          // FIX: Force validation if the user changed the value manually
          const isValueUnchanged = Number(options.value) === Number(options.data?.designCurrent);

          if (
            options.data?.designCurrentIsCalculated &&
            isValueUnchanged &&
            !isDesignCurrentValidationInteractive(options.data?.id)
          ) {
            return true;
          }

          const validation = options.data?.designCurrentValidation as NumberValidation | null;
          return validateNumber(options.value, validation, textContent, options.rule, translocoService);
        },
      },
    ],
  };
}

/**
 * Helper function to generate the BulkEditColumnOptions for the True Power column (read-only).
 * @param textContent The text content to be displayed for the column header.
 * @param translocoService The Transloco service used to translate validation error messages
 * @return BulkEditColumnOptions configured for the True Power column.
 */
export function getTruePowerColumn(textContent: string, translocoService: TranslocoService): BulkEditColumnOptions {
  return {
    dataField: LOAD_COLUMNS.truePower,
    caption: textContent,
    cssClass: 'column-header',
    dataType: 'string',
    alignment: 'right',
    allowEditing: true,
    width: 150,
    minWidth: 130,
    calculateSortValue: (rowData: any) => {
      if (!rowData.truePowerAvailable) return null;
      return Number(rowData.truePower) || 0;
    },
    validationRules: [
      {
        type: 'custom',
        validationCallback: (options: { data: any; value: any; rule: any }) => {
          if (!options.data?.truePowerAvailable) return true;
          const validation = options.data?.truePowerValidation as NumberValidation | null;
          return validateNumber(options.value, validation, textContent, options.rule, translocoService);
        },
      },
    ],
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
        },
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
        },
      },
    ],
  };
}

/**
 * Gets the design current display value, applying decimal place rounding when the value is calculated.
 * @param current The raw current value from the load.
 * @param displayableLoading The displayable loading metadata (provides isCalculated flag and decimal places).
 * @return The formatted current value, or null if no value is provided.
 */
export function getDesignCurrentValue(
  current: number | null | undefined,
  displayableLoading: DisplayableLoading | null | undefined
): number | null {
  if (current == null) return null;
  if (displayableLoading?.currentIsCalculated ?? true) {
    const dp = displayableLoading?.currentDecimalPlaces ?? 0;
    return Number(current.toFixed(dp));
  }
  return current;
}

/**
 * Returns the true power display value, or a fallback string when true power is not available.
 * @param displayableTruePower The displayable true power metadata.
 * @param notApplicableText The text to display when true power is not available.
 * @return The calculated display value or the not-applicable text.
 */
export function getTruePowerDisplayValue(
  displayableTruePower: DisplayableTruePower | null | undefined,
  notApplicableText: string
): string | null | undefined {
  return displayableTruePower?.available
    ? String(displayableTruePower.calculatedTruePowerDisplayValue ?? '')
    : notApplicableText;
}
