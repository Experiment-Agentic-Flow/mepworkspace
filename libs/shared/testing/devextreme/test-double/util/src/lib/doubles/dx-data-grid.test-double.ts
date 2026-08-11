/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, Output, forwardRef, ChangeDetectionStrategy } from '@angular/core';
import { DxDataGridComponent } from 'devextreme-angular';

@Component({
  selector: 'dx-data-grid',
  template: '<ng-content></ng-content>',
  providers: [
    {
      provide: DxDataGridComponent,
      useExisting: forwardRef(() => DxDataGridTestDoubleComponent),
    },
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxDataGridTestDoubleComponent {
  @Input() dataSource;
  @Input() columns;
  @Input() allowColumnReordering;
  @Input() visible;
  @Input() allowColumnResizing;
  @Input() rowAlternationEnabled;
  @Input() filterSyncEnabled;
  @Input() columnAutoWidth;
  @Input() hoverStateEnabled;
  @Input() showBorders;
  @Input() selectedRowKeys;
  @Input() height;
  @Input() disabled;
  @Input() noDataText;
  @Input() showRowLines;
  @Input() showColumnLines;
  @Input() focusedRowEnabled;
  @Input() columnMinWidth;
  @Input() showColumnHeaders;
  @Input() remoteOperations;
  @Input() wordWrapEnabled;
  @Input() columnResizingMode;
  @Input() scrolling;
  @Input() focusedRowIndex;
  @Input() focusedColumnIndex;
  @Output() onSelectionChanged = new EventEmitter<any>();
  @Output() onContentReady = new EventEmitter<any>();
  @Output() onToolbarPreparing = new EventEmitter<any>();
  @Output() onOptionChanged = new EventEmitter<any>();

  instance = {
    option: jest.fn().mockName('option'),
    on: jest.fn().mockName('on'),
    off: jest.fn().mockName('off'),
    columnOption: jest.fn().mockName('columnOption'),
    cellValue: jest.fn().mockName('cellValue'),
    addRow: jest.fn().mockName('addRow'),
    deleteRow: jest.fn().mockName('deleteRow'),
    filter: jest.fn().mockName('filter'),
    clearFilter: jest.fn().mockName('clearFilter'),
    clearGrouping: jest.fn().mockName('clearGrouping'),
    clearSorting: jest.fn().mockName('clearSorting'),
    getDataSource: jest
      .fn()
      .mockName('getDataSource')
      .mockReturnValue({
        load: jest.fn().mockName('load'),
      }),
    saveEditData: jest.fn().mockName('saveEditData'),
    hasEditData: jest.fn().mockName('hasEditData').mockReturnValue(false),
    totalCount: jest.fn().mockName('totalCount'),
    getVisibleRows: jest
      .fn()
      .mockName('getVisibleRows')
      .mockReturnValue([{ row: { rowIndex: null }, rowIndex: null }]),
    pageIndex: jest.fn().mockName('pageIndex').mockReturnValue(0),
    getVisibleColumns: jest.fn().mockName('getVisibleColumns').mockReturnValue([]),
    beginUpdate: jest.fn().mockName('beginUpdate'),
    endUpdate: jest.fn().mockName('endUpdate'),
    repaint: jest.fn().mockName('repaint'),
    element: jest
      .fn()
      .mockName('element')
      .mockReturnValue({
        querySelector: jest.fn().mockName('querySelector'),
      }),
    onEditorPreparing: jest.fn().mockName('onEditorPreparing'),
    editCell: jest.fn().mockName('editCell'),
    focus: jest.fn().mockName('focus'),
    getCellElement: jest.fn().mockName('getCellElement'),
    getKeyByRowIndex: jest.fn().mockName('getKeyByRowIndex'),
    getSelectedRowKeys: jest.fn().mockName('getSelectedRowKeys').mockReturnValue([]),
    updateDimensions: jest.fn().mockName('updateDimensions'),
  };

  summary = {};

  constructor() {}
}

@Component({
  selector: 'dxo-header-filter',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxoHeaderFilterTestDoubleComponent {
  @Input() visible;
  @Input() allowSearch;
}

@Component({
  selector: 'dxo-load-panel',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxoLoadPanelTestDoubleComponent {
  @Input() enabled;
  @Input() text;
}

@Component({
  selector: 'dxo-pager',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxoPagerTestDoubleComponent {
  @Input() showNavigationButtons;
  @Input() showInfo;
  @Input() infoText;
  @Input() visible;
}

@Component({
  selector: 'dxo-search-panel',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxoSearchPanelTestDoubleComponent {
  @Input() visible;
  @Input() width;
  @Input() placeholder;
}

@Component({
  selector: 'dxo-filter-panel',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxoFilterPanelTestDoubleComponent {
  @Input() visible;
  @Input() applyFilter;
}

@Component({
  selector: 'dxo-filter-row',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxoFilterRowTestDoubleComponent {
  @Input() visible;
  @Input() applyFilter;
}

@Component({
  selector: 'dxo-paging',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxoPagingTestDoubleComponent {
  @Input() enabled;
  @Input() pageSize;
  @Input() pageIndex;
}

@Component({
  selector: 'dxo-editing',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxoEditingTestDoubleComponent {
  @Input() allowUpdating;
  @Input() allowDeleting;
  @Input() allowAdding;
  @Input() useIcons;
  @Input() mode;
  @Input() confirmDelete;
}

@Component({
  selector: 'dxo-texts',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxoTextsTestDoubleComponent {
  @Input() confirmDeleteMessage;
}

@Component({
  selector: 'dxo-selection',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxoSelectionTestDoubleComponent {
  @Input() mode;
  @Input() showCheckBoxesMode;
}

@Component({
  selector: 'dxo-column-chooser',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxoColumnChooserTestDoubleComponent {
  @Input() mode;
  @Input() enabled;
}

@Component({
  selector: 'dxo-export',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxoExportTestDoubleComponent {
  @Input() enabled;
  @Input() fileName;
  @Input() allowExportSelectedData;
  @Input() customizeExcelCell;
}

@Component({
  selector: 'dxo-grouping',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxoGroupingTestDoubleComponent {
  @Input() contextMenuEnabled;
  @Input() autoExpandAll;
  @Input() expandMode;
  @Input() allowCollapsing;
}

@Component({
  selector: 'dxo-group-panel',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxoGroupPanelTestDoubleComponent {
  @Input() visible;
}

@Component({
  selector: 'dxo-summary',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxoSummaryTestDoubleComponent {
  @Input() calculateCustomSummary;
}

@Component({
  selector: 'dxi-group-item',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxiGroupItemTestDoubleComponent {
  @Input() column;
  @Input() summaryType;
  @Input() displayFormat;
  @Input() showInGroupFooter;
  @Input() alignByColumn;
  @Input() customizeText;
  @Input() name;
}

@Component({
  selector: 'dxi-sort-by-group-summary-info',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxiSortByGroupSummaryInfoTestDoubleComponent {
  @Input() summaryItem;
  @Input() sortOrder;
  @Input() groupColumn;
}

@Component({
  selector: 'dxi-data-grid-column',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxiDataGridColumnTestDoubleComponent {
  @Input() setCellValue;
  @Input() cssClass;
  @Input() allowEditing;
  @Input() allowSorting;
  @Input() allowFiltering;
  @Input() allowSearch;
  @Input() editorOptions;
  @Input() width;
  @Input() visible;
  @Input() dataField;
  @Input() alignment;
}

@Component({
  selector: 'dxi-data-grid-validation-rule',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxiDataGridValidationRuleTestDoubleComponent {
  @Input() message;
  @Input() ignoreEmptyValue;
}

@Component({
  selector: 'dxo-format',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxoFormatTestDoubleComponent {
  @Input() type;
  @Input() precision;
}

@Component({
  selector: 'dxo-scrolling',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxoScrollingTestDoubleComponent {
  @Input() mode;
  @Input() useNative;
  @Input() showScrollbar;
}

@Component({
  selector: 'dxo-sorting',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxoSortingTestDoubleComponent {
  @Input() mode;
  @Input() showSortIndexes: any;
}

@Component({
  selector: 'dxo-data-grid-editing',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxoDataGridEditingTestDoubleComponent {
  @Input() allowUpdating;
  @Input() allowDeleting;
}

@Component({
  selector: 'dxo-data-grid-filter-row',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxoDataGridFilterRowTestDoubleComponent {
  @Input() applyFilter;
  @Input() visible;
}

@Component({
  selector: 'dxo-data-grid-scrolling',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxoDataGridScrollingTestDoubleComponent {}

@Component({
  selector: 'dxo-data-grid-load-panel',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxoDataGridLoadPanelTestDoubleComponent {
  @Input() enabled;
}

@Component({
  selector: 'dxo-data-grid-texts',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxoDataGridTextsTestDoubleComponent {}

@Component({
  selector: 'dxo-data-grid-format',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxoDataGridFormatTestDoubleComponent {
  @Input() precision;
}

@Component({
  selector: 'dxo-data-grid-lookup',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxoDataGridLookupTestDoubleComponent {
  @Input() dataSource;
}

@Component({
  selector: 'dxo-state-storing',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxoStateStoringTestDoubleComponent {
  @Input() enabled;
  @Input() customLoad;
  @Input() customSave;
}
