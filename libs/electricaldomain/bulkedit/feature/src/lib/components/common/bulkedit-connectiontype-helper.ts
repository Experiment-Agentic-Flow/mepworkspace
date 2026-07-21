import { BulkEditColumnOptions } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import CustomStore from 'devextreme/data/custom_store';
import { Observable } from 'rxjs';
import { LOAD_COLUMNS } from '../bulkedit-load/bulkedit-load.constants';
import { createLookupCustomStore, createLookupFilterExpression, mapSelectionOptions } from './helper';

/**
 * Helper function to generate the BulkEditColumnOptions for the Connection Type column in the Bulk Edit grid.
 * @param caption The caption to be displayed for the Connection Type column header.
 * @return BulkEditColumnOptions configured for the Connection Type column.
 */
export function getConnectionTypeColumn(caption: string): BulkEditColumnOptions {
  return {
    dataField: LOAD_COLUMNS.connectionType,
    caption,
    cssClass: 'column-header',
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
    calculateFilterExpression: createLookupFilterExpression((rowData: any) =>
      resolveConnectionTypeDisplayText(rowData)
    ),
    calculateDisplayValue: (rowData: any) => resolveConnectionTypeDisplayText(rowData),
  };
}

/**
 * Handles editor options setup for the connectionType field.
 * Configures the data source and search functionality for the lookup editor.
 *
 * @param event The editor preparing event
 * @param rowId The row identifier (cableId or loadId)
 * @param getRowOptionsSignal A function returning the row options signal value (cached data)
 * @param rowOptions$ An observable of all row options keyed by row ID (async data)
 * @param extractConnectionTypeOpts A function that extracts connection type options from a row's cached data
 * @param searchEnabled Whether to enable search in the dropdown (default: true)
 */
export function setupConnectionTypeEditorOptions(
  event: any,
  rowId: string,
  getRowOptionsSignal: () => Record<string, any>,
  rowOptions$: Observable<Record<string, any>>,
  extractConnectionTypeOpts: (rowOpt: any) => any | undefined,
  searchEnabled: boolean = true
): void {
  if (event.dataField === LOAD_COLUMNS.connectionType) {
    const currentValue = event.row?.data?.connectionType as number | null;
    const currentDisplayText = resolveConnectionTypeDisplayText(event.row?.data);

    event.editorOptions = {
      ...event.editorOptions,
      dataSource: createConnectionTypeCustomStore(
        rowId,
        currentValue,
        currentDisplayText,
        getRowOptionsSignal,
        rowOptions$,
        extractConnectionTypeOpts
      ),
      searchEnabled,
    };
  }
}

/**
 * Resolves the display text for the connection type column from row data.
 *
 * @param rowData The row data object containing connectionTypeDisplay property
 * @return The display text, or empty string if not available
 */
function resolveConnectionTypeDisplayText(rowData: any): string {
  if (!rowData) return '';
  return rowData.connectionTypeDisplay || '';
}

/**
 * Creates a DevExtreme CustomStore for the connection type dropdown.
 * Falls back to a stub item while the API call is in-flight.
 *
 * @param rowId The row identifier (cableId or loadId)
 * @param currentValue The current connection type value for the row
 * @param currentDisplayText The current display text shown in the dropdown
 * @param getRowOptionsSignal A function returning the row options signal value (cached data)
 * @param rowOptions$ An observable of all row options keyed by row ID (async data)
 * @param extractConnectionTypeOpts A function that extracts connection type options from a row's cached data
 * @return A DevExtreme CustomStore configured for the connection type dropdown
 */
function createConnectionTypeCustomStore(
  rowId: string,
  currentValue: number | null,
  currentDisplayText: string,
  getRowOptionsSignal: () => Record<string, any>,
  rowOptions$: Observable<Record<string, any>>,
  extractConnectionTypeOpts: (rowOpt: any) => any | undefined
): CustomStore {
  return createLookupCustomStore<number>(
    rowId,
    currentValue,
    currentDisplayText,
    getRowOptionsSignal,
    rowOptions$,
    extractConnectionTypeOpts,
    (opts) => mapSelectionOptions(opts, 'displayValue')
  );
}
