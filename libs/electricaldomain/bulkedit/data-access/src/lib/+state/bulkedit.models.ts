import {
  ContentReadyEvent,
  EditCanceledEvent,
  EditingStartEvent,
  EditorPreparingEvent,
  FocusedCellChangedEvent,
  OptionChangedEvent,
  RowUpdatedEvent,
  RowUpdatingEvent,
  SavedEvent,
  SelectionChangedEvent,
} from 'devextreme/ui/data_grid';

export interface BulkEditEntity {
  id: string | number; // Primary ID
  name: string;
}

export interface BulkEditColumnOptions {
  dataField: string;
  caption?: string;
  dataType?: 'string' | 'number' | 'boolean' | 'date' | 'datetime';
  width?: number | string;
  minWidth?: number;
  allowEditing?: boolean;
  allowFiltering?: boolean;
  allowSorting?: boolean;
  visible?: boolean;
  cellTemplate?: string;
  editCellTemplate?: string;
  lookup?: {
    dataSource: any[];
    valueExpr: string;
    displayExpr: string;
  };
  validationRules?: any[];
  calculateCellValue?: (rowData: any) => any;
  setCellValue?: (newData: any, value: any, currentRowData: any) => void;
}

export interface BulkEditGridOptions {
  columns: BulkEditColumnOptions[];
  keyExpr?: string;
  dataSource?: any[];

  editing?: {
    mode?: 'cell' | 'batch' | 'row' | 'form' | 'popup';
    allowUpdating?: boolean;
    allowAdding?: boolean;
    allowDeleting?: boolean;
  };

  selection?: {
    mode?: 'single' | 'multiple' | 'none';
    showCheckBoxesMode?: 'always' | 'none' | 'onClick' | 'onLongTap';
    allowSelectAll?: boolean;
  };

  scrolling?: {
    mode?: 'standard' | 'virtual' | 'infinite';
    showScrollbar?: 'always' | 'never' | 'onHover' | 'onScroll';
    rowRenderingMode?: 'standard' | 'virtual';
  };

  filterRow?: {
    visible?: boolean;
    showOperationChooser?: boolean;
  };
  headerFilter?: {
    visible?: boolean;
  };

  showBorders?: boolean;
  showColumnLines?: boolean;
  showRowLines?: boolean;
  rowAlternationEnabled?: boolean;
  allowColumnResizing?: boolean;
  allowColumnReordering?: boolean;
  allowColumnFiltering?: boolean;
  allowColumnSorting?: boolean;
  columnAutoWidth?: boolean;
  wordWrapEnabled?: boolean;
  height?: string | number;
  width?: string | number;

  paging?: {
    enabled?: boolean;
    pageSize?: number;
  };

  pager?: {
    visible?: boolean;
    showPageSizeSelector?: boolean;
    allowedPageSizes?: number[];
    showNavigationButtons?: boolean;
    showInfo?: boolean;
    infoText?: string;
  };

  sorting?: {
    mode?: 'single' | 'multiple' | 'none';
  };

  columnChooser?: {
    enabled?: boolean;
    mode?: 'dragAndDrop' | 'select';
    title?: string;
    width?: number;
    height?: number;
  };

  onCellValueChanged?: (event: any) => void;
  onEditingStart?: (event: EditingStartEvent) => void;
  onEditorPreparing?: (event: EditorPreparingEvent) => void;
  onRowUpdating?: (event: RowUpdatingEvent) => void;
  onRowUpdated?: (event: RowUpdatedEvent) => void;
  onSelectionChanged?: (event: SelectionChangedEvent) => void;
  onContentReady?: (event: ContentReadyEvent) => void;
  onFilterChanged?: (event: any) => void;
  onOptionChanged?: (event: OptionChangedEvent) => void;
  onSaved?: (event: SavedEvent) => void;
  onEditCanceled?: (event: EditCanceledEvent) => void;
  onFocusedCellChanged?: (event: FocusedCellChangedEvent) => void;
}

export interface BulkEditChangeEvent {
  column: string; //affected column
  currentValue: any; //the new value set for the specific column
  previousValues: Map<string | number, any>;
  affectedKeys: (string | number)[];
  sourceKey: string | number;
}
