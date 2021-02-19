import { createExtensionMethods, MEPExtensionMethods } from '../extensions/extension-methods';
import { MEPColumnOptions } from './column-options';
import { createEditingOptions, DxEditingOptions } from './editing-options';
import { DxFilterRowOptions, createFilterRowOptions } from './filter-row-options';
import { createGroupingOptions, DxGroupingOptions } from './grouping-options';
import { createPagingOptions, DxPagingOptions } from './paging-options';
import { createScrollOptions, DxScrollOptions } from './scroll-options';
import { createSelectionOptions, DxSelectionOptions } from './selection-options';
import { createStateStoreOptions, DxStateStoreOptions } from './state-store-options';
import { MepSummaryOptions } from './summary-options';

// https://js.devexpress.com/Documentation/ApiReference/UI_Widgets/dxDataGrid/
export interface DxGridOptions {
  dataSource: any;
  allowColumnReordering: boolean;
  allowColumnResizing: boolean;
  class?: string;
  columnAutoWidth: boolean;
  columns: MEPColumnOptions[];
  editing: DxEditingOptions;
  filterRow: DxFilterRowOptions;
  height: number | string;
  hoverStateEnabled: boolean;
  keyExpr: string;
  noDataText: string;
  paging: DxPagingOptions;
  remoteOperations: any;
  selection: DxSelectionOptions;
  showBorders: boolean;
  showColumnHeaders: boolean;
  scrolling: DxScrollOptions;
  sorting: { mode: 'none' | 'multiple' | 'single' };
  stateStoring: DxStateStoreOptions;
  visible: boolean;
  width: number | string;
  onContentReady?: (event) => void;
  onEditorPreparing?: (event) => void;
  onToolbarPreparing?: (event) => void;
  onOptionChanged?: (event) => void;
  onSelectionChanged?: (event) => void;
  onRowRemoved?: (event) => void;
  onRowUpdating?: (event) => void;
  onExporting?: (event) => void;
  summary?: MepSummaryOptions;
  grouping: DxGroupingOptions;
}

export interface MEPGridOptions extends DxGridOptions {
  currencySymbol?: string;
  extensionMethods?: MEPExtensionMethods;
}

export const defaultMEPGridOptions: MEPGridOptions = {
  dataSource: [],
  allowColumnReordering: true,
  allowColumnResizing: true,
  columnAutoWidth: true,
  columns: [],
  editing: createEditingOptions(),
  extensionMethods: createExtensionMethods(),
  filterRow: createFilterRowOptions(),
  height: '100%',
  hoverStateEnabled: true,
  keyExpr: 'id',
  noDataText: undefined,
  paging: createPagingOptions(),
  remoteOperations: false,
  selection: createSelectionOptions(),
  showBorders: true,
  showColumnHeaders: true,
  scrolling: createScrollOptions(),
  sorting: { mode: 'none' },
  stateStoring: createStateStoreOptions(),
  visible: true,
  width: undefined,
  grouping: createGroupingOptions(),
};

/**
 * Create default options for the MEP Grid.
 * @praram options: Grid Options. Overlapping options will override their defaults.
 **/
export const createGridOptions = (options: Partial<MEPGridOptions>): MEPGridOptions => {
  if (!options.columns?.length) throw new Error("'specified grid options missing property 'columns'");
  return { ...defaultMEPGridOptions, ...options };
};
