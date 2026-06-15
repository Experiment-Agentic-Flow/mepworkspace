import { BulkEditColumnOptions } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import CustomStore from 'devextreme/data/custom_store';
import { Observable } from 'rxjs';
import { createLookupCustomStore, createLookupFilterExpression, mapSelectionOptions } from '../../common/helper';
import { LOAD_COLUMNS } from '../bulkedit-load.constants';

/**
 * Helper function to generate the BulkEditColumnOptions for the Load Type column in the Bulk Edit grid.
 * @param caption The caption to be displayed for the Load Type column header.
 * @return BulkEditColumnOptions configured for the Load Type column.
 */
export function getLoadTypeColumn(caption: string): BulkEditColumnOptions {
  return {
    dataField: LOAD_COLUMNS.loadTypeId,
    caption: caption,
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
        rowId, currentValue, currentDisplayText,
        getRowOptionsSignal, rowOptions$, extractLoadTypeOpts
      ),
      searchEnabled,
      itemTemplate: (itemData: any, _itemIndex: number, itemElement: any) => {
        const line1 = document.createElement('div');
        line1.textContent = itemData.description ?? '';
        line1.style.whiteSpace = 'normal';  // Allow wrapping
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
    rowId, currentValue, currentDisplayText,
    getRowOptionsSignal,
    rowOptions$,
    extractLoadTypeOpts,
    (opts) => mapSelectionOptions(opts, 'description')
  );
}
