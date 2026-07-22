import { BulkEditColumnOptions } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import {
  EarthFaultDisconnectionTime,
  MaxDisconnectionTimeMode,
} from '@hcworkspace/electricaldomain/common/data-access';
import CustomStore from 'devextreme/data/custom_store';
import { Observable } from 'rxjs';
import { LOAD_COLUMNS } from '../bulkedit-load/bulkedit-load.constants';
import { createLookupCustomStore, createLookupFilterExpression } from './helper';

/**
 * Helper function to generate the BulkEditColumnOptions for the Earth Fault column in the Bulk Edit grid.
 * @param caption The caption to be displayed for the Earth Fault column header.
 * @return BulkEditColumnOptions configured for the Earth Fault column.
 * This function sets up the column to allow editing, specifies the data field,
 * and defines how the display value should be calculated based on the row data.
 */
export function getEarthFaultColumn(caption: string): BulkEditColumnOptions {
  return {
    dataField: LOAD_COLUMNS.earthFaultValue,
    caption,
    cssClass: 'column-header',
    allowEditing: true,
    allowFiltering: true,
    allowHeaderFiltering: true,
    width: 180,
    minWidth: 130,
    lookup: {
      dataSource: [],
      valueExpr: 'value',
      displayExpr: 'description',
    },
    calculateFilterExpression: createLookupFilterExpression((rowData: any) => resolveEarthFaultDisplayText(rowData)),
    calculateDisplayValue: (rowData: any) => resolveEarthFaultDisplayText(rowData),
  };
}

/**
 * Handles editor options setup for the earthFaultValue field.
 * Configures the data source and search functionality for the lookup editor.
 *
 * @param event The editor preparing event
 * @param rowId The row identifier (cableId or loadId)
 * @param autoLabel The translated "Auto" label
 * @param getRowOptionsSignal A function returning the row options signal value (cached data)
 * @param rowOptions$ An observable of all row options keyed by row ID (async data)
 * @param extractEarthFaultOpts A function that extracts earth fault options from a row's cached data
 * @param searchEnabled Whether to enable search in the dropdown (default: true)
 */
export function setupEarthFaultEditorOptions(
  event: any,
  rowId: string,
  autoLabel: string,
  getRowOptionsSignal: () => Record<string, any>,
  rowOptions$: Observable<Record<string, any>>,
  extractEarthFaultOpts: (rowOpt: any) => any | undefined,
  searchEnabled: boolean = true
): void {
  if (event.dataField === LOAD_COLUMNS.earthFaultValue) {
    const currentCompositeValue = event.row?.data?.earthFaultValue as string | null;
    const currentDisplayText = resolveEarthFaultDisplayText(event.row?.data);

    event.editorOptions = {
      ...event.editorOptions,
      dataSource: createEarthFaultCustomStore(
        rowId,
        currentCompositeValue,
        currentDisplayText,
        autoLabel,
        getRowOptionsSignal,
        rowOptions$,
        extractEarthFaultOpts
      ),
      searchEnabled,
    };
  }
}

/**
 * Resolves the display text for the earth fault column from row data.
 * Extracts the pre-computed display text that matches the current dropdown value.
 *
 * @param rowData The row data object containing earthFaultDisplay property
 * @return The display text, or empty string if not available
 * @private
 */
function resolveEarthFaultDisplayText(rowData: any): string {
  return rowData.earthFaultDisplay ?? '';
}

/**
 * Encodes an EarthFaultDisconnectionTime setting into a composite string key for the dropdown.
 * Converts the mode and optional time value into a composite format:
 * - "auto" for MaxDisconnectionTimeMode.Auto
 * - "fixed:0.4" for Fixed mode with time (e.g., 0.4 seconds)
 *
 * @param setting The EarthFaultDisconnectionTime setting to encode, or null/undefined if not set
 * @return The encoded composite value, or null if no setting exists
 */
export function encodeEarthFaultValue(setting: EarthFaultDisconnectionTime | null | undefined): string | null {
  if (!setting) return null;

  if (setting.maxDisconnectionTimeMode === MaxDisconnectionTimeMode.Auto) {
    return 'auto';
  }
  return `fixed:${setting.disconnectionTime}`;
}

/**
 * Decodes a composite earth fault dropdown value back into EarthFaultDisconnectionTime fields.
 * Reverses the encoding performed by encodeEarthFaultValue:
 * - "auto" → { maxDisconnectionTimeMode: Auto, disconnectionTime: null }
 * - "fixed:0.4" → { maxDisconnectionTimeMode: Fixed, disconnectionTime: 0.4 }
 *
 * @param compositeValue The composite value to decode (e.g., "auto" or "fixed:0.4")
 * @return Decoded object with mode and time values
 */
export function decodeEarthFaultValue(compositeValue: string): {
  maxDisconnectionTimeMode: MaxDisconnectionTimeMode;
  disconnectionTime: number | null;
} {
  if (compositeValue === 'auto') {
    return { maxDisconnectionTimeMode: MaxDisconnectionTimeMode.Auto, disconnectionTime: null };
  }
  // e.g. "fixed:0.4"
  const time = parseFloat(compositeValue.split(':')[1]);
  return { maxDisconnectionTimeMode: MaxDisconnectionTimeMode.Fixed, disconnectionTime: time };
}

/**
 * Creates a DevExtreme CustomStore for the earth fault dropdown.
 * Wraps the generic createLookupCustomStore with earth-fault-specific mapping.
 *
 * @param rowId The row identifier (cableId or loadId)
 * @param currentValue The current composite value for the row (e.g., "auto" or "fixed:0.4")
 * @param currentDisplayText The current display text shown in the dropdown
 * @param autoLabel The translated "Auto" label
 * @param getRowOptionsSignal A function returning the row options signal value (cached data)
 * @param rowOptions$ An observable of all row options keyed by row ID (async data)
 * @param extractEarthFaultOpts A function that extracts earth fault options from a row's cached data
 * @return A DevExtreme CustomStore configured for the earth fault dropdown
 */
function createEarthFaultCustomStore(
  rowId: string,
  currentValue: string | null,
  currentDisplayText: string,
  autoLabel: string,
  getRowOptionsSignal: () => Record<string, any>,
  rowOptions$: Observable<Record<string, any>>,
  extractEarthFaultOpts: (rowOpt: any) => any | undefined
): CustomStore {
  return createLookupCustomStore(
    rowId,
    currentValue,
    currentDisplayText,
    getRowOptionsSignal,
    rowOptions$,
    extractEarthFaultOpts,
    (opts) => mapEarthFaultOptions(opts, autoLabel)
  );
}

/**
 * Maps EarthFaultDisconnectionTimeOptions into a flat dropdown list.
 * Transforms the API response structure into DevExtreme lookup items.
 * Always starts with "Auto" option, followed by all available fixed-time options.
 * Marks unavailable options as disabled.
 *
 * @param opts The raw earth fault disconnection time options from the API
 * @param autoLabel The translated "Auto" label
 * @return Array of dropdown items with value, description, and disabled status
 * @private
 */
function mapEarthFaultOptions(
  opts: any,
  autoLabel: string
): { value: string; description: string; disabled: boolean }[] {
  const items: { value: string; description: string; disabled: boolean }[] = [];

  // 1. Add "Auto" as the first item
  items.push({
    value: 'auto',
    description: autoLabel,
    disabled: false,
  });

  // 2. Add all fixed disconnection time options
  const availableOptions = opts?.disconnectionTime?.availableOptions ?? [];
  for (const opt of availableOptions) {
    if (opt.value != null) {
      items.push({
        value: `fixed:${opt.value}`,
        description: opt.displayValue ?? `${opt.value}`,
        disabled: !opt.available,
      });
    }
  }

  return items;
}
