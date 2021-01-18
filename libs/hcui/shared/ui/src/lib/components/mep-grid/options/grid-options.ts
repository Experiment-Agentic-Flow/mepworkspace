import { createExtensionMethods, MEPExtensionMethods } from '../extensions/extension-methods';
import { MEPColumnOptions } from './column-options';
import { createEditingOptions, DxEditingOptions } from './editing-options';
import { createPagingOptions, DxPagingOptions } from './paging-options';
import { createScrollOptions, DxScrollOptions } from './scroll-options';
import { createSelectionOptions } from './selection-options';
import { createStateStoreOptions, DxStateStoreOptions } from './state-store-options';


// https://js.devexpress.com/Documentation/ApiReference/UI_Widgets/dxDataGrid/
export interface DxGridOptions {
  dataSource: any;
  allowColumnReordering: boolean;
  allowColumnResizing: boolean;
  class?: string;
  columnAutoWidth: boolean;
  columns: MEPColumnOptions[];
  editing: DxEditingOptions;
  height: number | string;
  hoverStateEnabled: boolean;
  keyExpr: string;
  noDataText: string;
  paging: DxPagingOptions;
  remoteOperations: boolean;
  selection: {};
  showBorders: boolean;
  showColumnHeaders: boolean;
  scrolling: DxScrollOptions;
  sorting: {};
  stateStoring: DxStateStoreOptions;
  visible: boolean;
  width: number | string;
  onContentReady: (event) => void;
  onEditorPreparing: (event) => void;
}

export interface MEPGridOptions extends DxGridOptions {
  currencySymbol?: string;
  extensionMethods?: MEPExtensionMethods;
}

export const defaultEditorPreparing = (e) => {
  if (e.editorOptions) {
    e.editorOptions.onFocusIn = ({ element }) => {
      const input = element.querySelector('.dx-texteditor-input');
      if (input) input.select();
    };
  }
}

export const defaultMEPGridOptions: MEPGridOptions = {
  dataSource: [],
  allowColumnReordering: true,
  allowColumnResizing: true,
  columnAutoWidth: true,
  columns: [],
  editing: createEditingOptions(),
  height: "100%",
  hoverStateEnabled: true,
  keyExpr: 'id',
  noDataText: undefined,
  paging: createPagingOptions(),
  remoteOperations: false,
  selection: createSelectionOptions(),
  showBorders: true,
  showColumnHeaders: true,
  scrolling: createScrollOptions(),
  sorting: {},
  stateStoring: createStateStoreOptions(),
  visible: true,
  width: undefined,
  onContentReady: undefined,
  onEditorPreparing: defaultEditorPreparing,
  extensionMethods: createExtensionMethods()
}

/**
 * Create default options for the MEP Grid.
 * @praram options: Grid Options. Overlapping options will override their defaults.
 **/
export const createGridOptions = (options: Partial<MEPGridOptions>): MEPGridOptions => {
  if (!options.columns?.length) throw new Error("'specified grid options missing property 'columns'")
  return { ...defaultMEPGridOptions, ...options };
};