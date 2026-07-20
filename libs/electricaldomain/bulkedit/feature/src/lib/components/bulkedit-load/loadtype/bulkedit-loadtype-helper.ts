import { BulkEditColumnOptions, NumberValidation } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { TranslocoService } from '@jsverse/transloco';
import CustomStore from 'devextreme/data/custom_store';
import { Observable } from 'rxjs';
import {
  createLookupCustomStore,
  createLookupFilterExpression,
  mapSelectionOptions,
  validateNumber,
} from '../../common/helper';
import { LOAD_COLUMNS } from '../bulkedit-load.constants';

/**
 * Helper function to generate the BulkEditColumnOptions for the Load Type column in the Bulk Edit grid.
 * @param textContent The text content to be displayed for the Load Type column header.
 * @return BulkEditColumnOptions configured for the Load Type column.
 */
export function getLoadTypeColumn(textContent: string): BulkEditColumnOptions {
  return {
    dataField: LOAD_COLUMNS.loadTypeId,
    caption: textContent,
    allowEditing: true,
    allowFiltering: true,
    allowHeaderFiltering: true,
    width: 200,
    minWidth: 150,
    lookup: {
      dataSource: [],
      valueExpr: 'value',
      displayExpr: 'description',
    },
    calculateFilterExpression: createLookupFilterExpression((rowData: any) => resolveLoadTypeDisplayText(rowData)),
    calculateDisplayValue: (rowData: any) => resolveLoadTypeDisplayText(rowData),
  };
}

/**
 * Handles editor options setup for the loadTypeId field.
 * Configures the data source and search functionality for the lookup editor.
 *
 * @param event The editor preparing event
 * @param rowId The row identifier (loadId)
 * @param getRowOptionsSignal A function returning the row options signal value (cached data)
 * @param rowOptions$ An observable of all row options keyed by row ID (async data)
 * @param extractLoadTypeOpts A function that extracts load type options from a row's cached data
 * @param searchEnabled Whether to enable search in the dropdown (default: true)
 */
export function setupLoadTypeEditorOptions(
  event: any,
  rowId: string,
  getRowOptionsSignal: () => Record<string, any>,
  rowOptions$: Observable<Record<string, any>>,
  extractLoadTypeOpts: (rowOpt: any) => any | undefined,
  searchEnabled: boolean = true
): void {
  if (event.dataField === LOAD_COLUMNS.loadTypeId) {
    const currentValue = event.row?.data?.loadTypeId as number | null;
    const currentDisplayText = resolveLoadTypeDisplayText(event.row?.data);

    event.editorOptions = {
      ...event.editorOptions,
      dataSource: createLoadTypeCustomStore(
        rowId,
        currentValue,
        currentDisplayText,
        getRowOptionsSignal,
        rowOptions$,
        extractLoadTypeOpts
      ),
      searchEnabled,
      itemTemplate: (itemData: any, _itemIndex: number, itemElement: any) => {
        const line1 = document.createElement('div');
        line1.textContent = itemData.description ?? '';
        line1.style.whiteSpace = 'normal'; // Allow wrapping
        itemElement.appendChild(line1);
      },
    };
  }
}

/**
 * Resolves the display text for the load type column from row data.
 *
 * @param rowData The row data object containing loadTypeDisplayName property
 * @return The display text, or empty string if not available
 */
function resolveLoadTypeDisplayText(rowData: any): string {
  if (!rowData) return '';
  return rowData.loadTypeDisplayName || '';
}

/**
 * Creates a DevExtreme CustomStore for the load type dropdown.
 * Falls back to a stub item while the API call is in-flight.
 *
 * @param rowId The row identifier (loadId)
 * @param currentValue The current load type value for the row
 * @param currentDisplayText The current display text shown in the dropdown
 * @param getRowOptionsSignal A function returning the row options signal value (cached data)
 * @param rowOptions$ An observable of all row options keyed by row ID (async data)
 * @param extractLoadTypeOpts A function that extracts load type options from a row's cached data
 * @return A DevExtreme CustomStore configured for the load type dropdown
 */
function createLoadTypeCustomStore(
  rowId: string,
  currentValue: number | null,
  currentDisplayText: string,
  getRowOptionsSignal: () => Record<string, any>,
  rowOptions$: Observable<Record<string, any>>,
  extractLoadTypeOpts: (rowOpt: any) => any | undefined
): CustomStore {
  return createLookupCustomStore<number>(
    rowId,
    currentValue,
    currentDisplayText,
    getRowOptionsSignal,
    rowOptions$,
    extractLoadTypeOpts,
    (opts) => mapSelectionOptions(opts, 'description')
  );
}

/**
 * Helper function to generate the BulkEditColumnOptions for the "30mA RCD Required" read-only column.
 *
 * @param caption The translated caption for the column header.
 * @param yesText The translated display text for the "Yes" option.
 * @param noText The translated display text for the "No" option.
 * @return BulkEditColumnOptions configured for the 30mA RCD Required column.
 */
export function getIs30mARcdRequiredColumn(caption: string, yesText: string, noText: string): BulkEditColumnOptions {
  return {
    dataField: LOAD_COLUMNS.is30mARcdRequired,
    caption,
    cssClass: 'narrow-column-header readonly-column-header',
    allowEditing: false,
    width: 110,
    minWidth: 90,
    lookup: {
      dataSource: [
        { value: true, text: yesText },
        { value: false, text: noText },
      ],
      valueExpr: 'value',
      displayExpr: 'text',
    },
  };
}

/**
 * Helper function to generate the BulkEditColumnOptions for the "Is Domestic Lighting" column.
 *
 * @param textContent The translated text content for the column header.
 * @param yesText The translated display text for the "Yes" option.
 * @param noText The translated display text for the "No" option.
 * @return BulkEditColumnOptions configured for the Is Domestic Lighting column.
 */
export function getIsDomesticLightingColumn(
  textContent: string,
  yesText: string,
  noText: string
): BulkEditColumnOptions {
  return {
    dataField: LOAD_COLUMNS.isDomesticLighting,
    caption: textContent,
    allowEditing: true,
    cssClass: 'narrow-column-header',
    width: 110,
    minWidth: 90,
    lookup: {
      dataSource: [
        { value: true, text: yesText },
        { value: false, text: noText },
      ],
      valueExpr: 'value',
      displayExpr: 'text',
    },
  };
}

/**
 * Helper function to generate the BulkEditColumnOptions for the "Socket Used By Instructed Or Skilled Person" column.
 *
 * @param textContent The text content for the column header.
 * @param title The title attribute for the column header (tooltip).
 * @param yesText The translated display text for the "Yes" option.
 * @param noText The translated display text for the "No" option.
 * @return BulkEditColumnOptions configured for the Socket Used By Instructed Or Skilled Person column.
 */
export function getSocketUsedByInstructedOrSkilledPersonColumn(
  textContent: string,
  title: string,
  yesText: string,
  noText: string
): BulkEditColumnOptions {
  return {
    dataField: LOAD_COLUMNS.socketUsedByInstructedOrSkilledPerson,
    headerCellTemplate: (container) => {
      container.textContent = textContent;
      container.title = title;
    },
    cssClass: 'narrow-column-header',
    allowEditing: false,
    visible: false, //This column it is not visible because it is not applicable for VDE, will be handled when we will add the other regulations.
    width: 110,
    minWidth: 90,
    lookup: {
      dataSource: [
        { value: true, text: yesText },
        { value: false, text: noText },
      ],
      valueExpr: 'value',
      displayExpr: 'text',
    },
  };
}

/**
 * Helper function to generate the BulkEditColumnOptions for the "Socket Not In Dwelling" column.
 *
 * @param textContent The text content for the column header.
 * @param title The title attribute for the column header (tooltip).
 * @param yesText The translated display text for the "Yes" option.
 * @param noText The translated display text for the "No" option.
 * @return BulkEditColumnOptions configured for the Socket Not In Dwelling column.
 */
export function getSocketNotInDwellingColumn(
  textContent: string,
  title: string,
  yesText: string,
  noText: string
): BulkEditColumnOptions {
  return {
    dataField: LOAD_COLUMNS.socketNotInDwelling,
    headerCellTemplate: (container) => {
      container.textContent = textContent;
      container.title = title;
    },
    cssClass: 'narrow-column-header',
    allowEditing: false,
    visible: false, //This column it is not visible because it is not applicable for VDE, will be handled when we will add the other regulations.
    width: 110,
    minWidth: 90,
    lookup: {
      dataSource: [
        { value: true, text: yesText },
        { value: false, text: noText },
      ],
      valueExpr: 'value',
      displayExpr: 'text',
    },
  };
}

/**
 * Helper function to generate the BulkEditColumnOptions for the "Socket Used Under Supervision" column.
 *
 * @param textContent The text content for the column header.
 * @param title The title attribute for the column header (tooltip).
 * @param yesText The translated display text for the "Yes" option.
 * @param noText The translated display text for the "No" option.
 * @return BulkEditColumnOptions configured for the Socket Used Under Supervision column.
 */
export function getSocketUsedUnderSupervisionColumn(
  textContent: string,
  title: string,
  yesText: string,
  noText: string
): BulkEditColumnOptions {
  return {
    dataField: LOAD_COLUMNS.socketUsedUnderSupervision,
    headerCellTemplate: (container) => {
      container.textContent = textContent;
      container.title = title;
    },
    cssClass: 'narrow-column-header',
    allowEditing: true,
    width: 110,
    minWidth: 90,
    lookup: {
      dataSource: [
        { value: true, text: yesText },
        { value: false, text: noText },
      ],
      valueExpr: 'value',
      displayExpr: 'text',
    },
  };
}

/**
 * Helper function to generate the BulkEditColumnOptions for the "Socket Is For Specific Equipment" column.
 *
 * @param textContent The text content for the column header.
 * @param title The title attribute for the column header (tooltip).
 * @param yesText The translated display text for the "Yes" option.
 * @param noText The translated display text for the "No" option.
 * @return BulkEditColumnOptions configured for the Socket Is For Specific Equipment column.
 */
export function getSocketIsForSpecificEquipmentColumn(
  textContent: string,
  title: string,
  yesText: string,
  noText: string
): BulkEditColumnOptions {
  return {
    dataField: LOAD_COLUMNS.socketIsForSpecificEquipment,
    headerCellTemplate: (container) => {
      container.textContent = textContent;
      container.title = title;
    },
    allowEditing: true,
    cssClass: 'narrow-column-header',
    width: 110,
    minWidth: 90,
    lookup: {
      dataSource: [
        { value: true, text: yesText },
        { value: false, text: noText },
      ],
      valueExpr: 'value',
      displayExpr: 'text',
    },
  };
}

/**
 * Helper function to generate the BulkEditColumnOptions for the "Installed In Location Which Requires AFDD" column.
 *
 * @param textContent The text content for the column header.
 * @param title The title attribute for the column header (tooltip).
 * @param yesText The translated display text for the "Yes" option.
 * @param noText The translated display text for the "No" option.
 * @return BulkEditColumnOptions configured for the Installed In Location Which Requires AFDD column.
 */
export function getInstalledInLocationWhichRequiresAfddColumn(
  textContent: string,
  title: string,
  yesText: string,
  noText: string
): BulkEditColumnOptions {
  return {
    dataField: LOAD_COLUMNS.installedInLocationWhichRequiresAfdd,
    headerCellTemplate: (container) => {
      container.textContent = textContent;
      container.title = title;
    },
    cssClass: 'narrow-column-header',
    allowEditing: false,
    visible: false, //This column it is not visible because it is not applicable for VDE, will be handled when we will add the other regulations.
    width: 110,
    minWidth: 90,
    lookup: {
      dataSource: [
        { value: true, text: yesText },
        { value: false, text: noText },
      ],
      valueExpr: 'value',
      displayExpr: 'text',
    },
  };
}

/**
 * Helper function to generate the BulkEditColumnOptions for the "Length To First Fitting" column.
 *
 * @param textContent The translated text content for the column header.
 * @param translocoService The Transloco service used to translate validation error messages.
 * @return BulkEditColumnOptions configured for the Length To First Fitting column.
 */
export function getLengthToFirstFittingColumn(
  textContent: string,
  translocoService: TranslocoService
): BulkEditColumnOptions {
  return {
    dataField: LOAD_COLUMNS.lengthToFirstFitting,
    caption: textContent,
    dataType: 'number',
    cssClass: 'narrow-column-header',
    allowEditing: true,
    width: 110,
    minWidth: 90,
    validationRules: [
      {
        type: 'custom',
        validationCallback: (options: { data: any; value: any; rule: any }) => {
          if (!options.data?.lengthToFirstFittingAvailable) return true;
          const validation = options.data?.lengthToFirstFittingValidation as NumberValidation | null;
          return validateNumber(options.value, validation, textContent, options.rule, translocoService);
        },
      },
    ],
  };
}
