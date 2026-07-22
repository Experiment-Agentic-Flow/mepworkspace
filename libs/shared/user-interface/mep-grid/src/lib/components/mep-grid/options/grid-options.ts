import { TemplateRef } from '@angular/core';
import { dxDataGridOptions } from 'devextreme/ui/data_grid';
import { cloneDeep } from 'lodash';
import { MEPExtensionMethods } from '../extensions/extension-methods';
import { MEPColumnOptions } from './column-options';
import { createEditingOptions, MEPEditingOptions } from './editing-options';
import { createExcelExportOptions } from './excel-export-options';
import { createFilterOptions } from './filter-options';
import { createGroupPanelOptions } from './group-panel-options';
import { createGroupingOptions, MEPGroupingOptions } from './grouping-options';
import { createKeyboardNavigationOptions } from './keyboard-navigation-options';
import { createPagingOptions } from './paging-options';
import { createScrollOptions } from './scroll-options';
import { createSelectionOptions, MEPSelectionOptions } from './selection-options';
import { createStateStoreOptions } from './state-store-options';
import { MEPSummaryOptions } from './summary-options';
import { createToolbarOptions, MEPToolbarOptions } from './toolbar-options';

// https://js.devexpress.com/Documentation/ApiReference/UI_Widgets/dxDataGrid/
export interface MEPGridOptions extends Omit<
  dxDataGridOptions,
  'columns' | 'summary' | 'selection' | 'grouping' | 'editing'
> {
  currencySymbol?: string;
  editing?: MEPEditingOptions;
  extensionMethods?: MEPExtensionMethods;
  columns: MEPColumnOptions[];
  summary?: MEPSummaryOptions;
  columnAutoWidth?: boolean;
  toolbarOptions?: MEPToolbarOptions;
  selection?: MEPSelectionOptions;
  noDataInfoGraphic?: {
    imageSrc: string;
    title?: string;
    message: string;
    messageTemplate?: TemplateRef<any>;
    showOnlyOnInitialLoad?: boolean;
    buttonText?: string;
    buttonAction?: () => void;
  };
  grouping?: MEPGroupingOptions;
  showColumnHeaderTooltips?: boolean;
  disableCellEditor?: (dataField: string, rowIndex: number, rowData: any) => boolean;
  showSelectedItemsCount?: boolean;
  showFiltersCount?: boolean;
  onEditorPreparing?: (event: any) => void;
  showContextMenu?: boolean;
  showSortMenuItems?: boolean;
}

export const defaultMEPGridOptions: MEPGridOptions = {
  dataSource: [],
  allowColumnReordering: true,
  allowColumnResizing: true,
  columnAutoWidth: true,
  columns: [],
  editing: createEditingOptions(),
  export: createExcelExportOptions(),
  height: '100%',
  hoverStateEnabled: true,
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
  groupPanel: createGroupPanelOptions(),
  summary: {},
  toolbarOptions: createToolbarOptions(),
  wordWrapEnabled: true,
  columnResizingMode: 'widget',
  keyboardNavigation: createKeyboardNavigationOptions(),
  columnMinWidth: 16,
  noDataInfoGraphic: undefined,
  showColumnHeaderTooltips: false,
  disableCellEditor: undefined,
  filterRow: createFilterOptions(),
  /**
   * When true, displays a "selected / total" item count label above the grid.
   * Total reflects the paginated response count if pagination is enabled, or the local row count if not.
   **/
  showSelectedItemsCount: false,
  showFiltersCount: false,
  showContextMenu: false,
  showSortMenuItems: false,
};

/**
 * Create default options for the MEP Grid.
 * @param options: Grid Options. Overlapping options will override their defaults.
 **/
export const createGridOptions = (options: Partial<MEPGridOptions>): MEPGridOptions => {
  if (!options.columns?.length) throw new Error("'specified grid options missing property 'columns'");
  //this is needed because the `defaultMEPGridOptions` will get overriden otherwise
  const defaultGridOptions = cloneDeep(defaultMEPGridOptions);
  return { ...defaultGridOptions, ...options };
};
