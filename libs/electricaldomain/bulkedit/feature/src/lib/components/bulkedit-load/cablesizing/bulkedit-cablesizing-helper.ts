import { BulkEditColumnOptions, DisplayableMaxCableSize } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import CustomStore from 'devextreme/data/custom_store';
import { Observable } from 'rxjs';
import { createLookupCustomStore, createLookupFilterExpression, mapSelectionOptions } from '../../common/helper';
import { LOAD_COLUMNS } from '../bulkedit-load.constants';

/**
 * Helper function to generate the BulkEditColumnOptions for the Max Cable Size column in the Bulk Edit grid.
 * @param caption The caption to be displayed for the Max Cable Size column header.
 * @return BulkEditColumnOptions configured for the Max Cable Size column.
 */
export function getMaxCableSizeColumn(caption: string): BulkEditColumnOptions {
  return {
    dataField: LOAD_COLUMNS.maxCableSize,
    caption,
    cssClass: 'column-header null-placeholder',
    allowEditing: true,
    width: 140,
    minWidth: 120,
    lookup: {
      dataSource: [],
      valueExpr: 'value',
      displayExpr: 'description',
    },
    calculateFilterExpression: createLookupFilterExpression((rowData: any) => resolveMaxCableSizeDisplayText(rowData)),
    calculateDisplayValue: (rowData: any) => resolveMaxCableSizeDisplayText(rowData),
  };
}

/**
 * Handles editor options setup for the maxCableSize field.
 * Configures the data source for the lookup editor based on per-row options from the store.
 *
 * @param event The editor preparing event
 * @param rowId The load row identifier
 * @param getRowOptionsSignal A function returning the row options signal value (cached data)
 * @param rowOptions$ An observable of all row options keyed by row ID (async data)
 * @param extractMaxCableSizeOpts A function that extracts the maxCableSize availableOptions from a row's cached data
 * @param searchEnabled Whether to enable search in the dropdown (default: true)
 */
export function setupMaxCableSizeEditorOptions(
  event: any,
  rowId: string,
  getRowOptionsSignal: () => Record<string, any>,
  rowOptions$: Observable<Record<string, any>>,
  extractMaxCableSizeOpts: (rowOpt: any) => any | undefined,
  searchEnabled: boolean = true
): void {
  if (event.dataField === LOAD_COLUMNS.maxCableSize) {
    const currentValue = event.row?.data?.maxCableSize as number | null;
    const currentDisplayText = resolveMaxCableSizeDisplayText(event.row?.data);

    event.editorOptions = {
      ...event.editorOptions,
      dataSource: createMaxCableSizeCustomStore(
        rowId,
        currentValue,
        currentDisplayText,
        getRowOptionsSignal,
        rowOptions$,
        extractMaxCableSizeOpts
      ),
      searchEnabled,
      placeholder: currentDisplayText || '',
    };
  }
}

/**
 * Derives the display text for the max cable size from the displayable model.
 *
 * - Not connected to cable → blank
 * - Connected but fixed size → fixedCableSize value
 * - Connected and auto → maxCableSizeDisplayValue
 *
 * @param model The displayable max cable size model from the backend
 * @return The display text for the cell, or empty string if not connected
 */
export function getMaxCableSizeDisplayText(model: DisplayableMaxCableSize | null | undefined): string {
  if (!model || !(model.isConnectedToCable ?? false)) return '';
  if (!(model.isAutoCableSize ?? true)) return model.fixedCableSizeDisplayValue ?? '';
  return model.maxCableSizeDisplayValue ?? '';
}

/**
 * Resolves the display text for the max cable size column from row data.
 *
 * @param rowData The row data object containing maxCableSizeDisplay property
 * @return The display text, or empty string if not available
 */
function resolveMaxCableSizeDisplayText(rowData: any): string {
  if (!rowData) return '';
  return rowData.maxCableSizeDisplay || '';
}

/**
 * Returns true when the max cable size cell should be editable
 * (connected to a cable AND using auto sizing).
 *
 * @param model The displayable max cable size model from the backend
 * @return Whether the max cable size cell is editable
 */
export function isMaxCableSizeEditable(model: DisplayableMaxCableSize | null | undefined): boolean {
  if (!model) return false;
  return (model.isConnectedToCable ?? false) && (model.isAutoCableSize ?? true);
}

/**
 * Creates a DevExtreme CustomStore for the max cable size dropdown.
 * Falls back to a stub item while the API call is in-flight.
 *
 * @param rowId The row identifier (loadId)
 * @param currentValue The current max cable size value for the row
 * @param currentDisplayText The current display text shown in the dropdown
 * @param getRowOptionsSignal A function returning the row options signal value (cached data)
 * @param rowOptions$ An observable of all row options keyed by row ID (async data)
 * @param extractMaxCableSizeOpts A function that extracts the maxCableSize availableOptions from a row's cached data
 * @return A DevExtreme CustomStore configured for the max cable size dropdown
 */
function createMaxCableSizeCustomStore(
  rowId: string,
  currentValue: number | null,
  currentDisplayText: string,
  getRowOptionsSignal: () => Record<string, any>,
  rowOptions$: Observable<Record<string, any>>,
  extractMaxCableSizeOpts: (rowOpt: any) => any | undefined
): CustomStore {
  return createLookupCustomStore<number | null>(
    rowId,
    currentValue,
    currentDisplayText,
    getRowOptionsSignal,
    rowOptions$,
    extractMaxCableSizeOpts,
    (opts) => mapSelectionOptions(opts, 'displayValue')
  );
}
