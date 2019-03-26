import { Component, Input } from "@angular/core";

// tslint:disable-next-line:component-selector
@Component({ selector: 'dx-data-grid', template: '' })
export class DxDataGridTestDoubleComponent {
  @Input() dataSource;
  @Input() allowColumnReordering;
  @Input() allowColumnResizing;
  @Input() rowAlternationEnabled;
  @Input() filterSyncEnabled;
  @Input() columnAutoWidth;
  @Input() hoverStateEnabled;
  @Input() showBorders;
  

  instance = {
    cellValue: () => { },
    addRow: () => { },
  }
}

// tslint:disable-next-line:component-selector
@Component({ selector: 'dxo-header-filter', template: '' })
export class DxoHeaderFilterTestDoubleComponent {
  @Input() visible;
  @Input() allowSearch;
}

// tslint:disable-next-line:component-selector
@Component({ selector: 'dxo-search-panel', template: '' })
export class DxoSearchPanelTestDoubleComponent {
  @Input() visible;
  @Input() width;
}

// tslint:disable-next-line:component-selector
@Component({ selector: 'dxo-filter-panel', template: '' })
export class DxoFilterPanelTestDoubleComponent {
  @Input() visible;
}

// tslint:disable-next-line:component-selector
@Component({ selector: 'dxo-paging', template: '' })
export class DxoPagingTestDoubleComponent {
  @Input() enabled;
  @Input() pageSize;
  @Input() pageIndex;
}

// tslint:disable-next-line:component-selector
@Component({ selector: 'dxo-editing', template: '' })
export class DxoEditingTestDoubleComponent {
  @Input() allowUpdating;
  @Input() allowDeleting;
  @Input() allowAdding;
  @Input() useIcons;
  @Input() mode;
}

// tslint:disable-next-line:component-selector
@Component({ selector: 'dxo-texts', template: '' })
export class DxoTextsTestDoubleComponent {
  @Input() confirmDeleteMessage;
}

// tslint:disable-next-line:component-selector
@Component({ selector: 'dxi-column', template: '' })
export class DxiColumnTestDoubleComponent {
  @Input() visible;
  @Input() setCellValue;
  @Input() allowFiltering;
  @Input() allowSorting;
  @Input() width;
  @Input() dataField;
  @Input() headerCellTemplate;
  @Input() caption;
  @Input() allowEditing;
  @Input() cellTemplate;
  @Input() alignment;
  @Input() showInColumnChooser;
  @Input() editorOptions;

}

// tslint:disable-next-line:component-selector
@Component({ selector: 'dxo-selection', template: '' })
export class DxoSelectionTestDoubleComponent {
  @Input() mode;
  @Input() showCheckBoxesMode;
}

// tslint:disable-next-line: component-selector
@Component({ selector: 'dxo-column-chooser', template: '' })
export class DxoColumnChooserTestDoubleComponent {
  @Input() mode;
  @Input() enabled;
}

// tslint:disable-next-line: component-selector
@Component({ selector: 'dxo-export', template: '' })
export class DxoExportTestDoubleComponent {
 @Input() enabled;
 @Input() fileName;
 @Input()allowExportSelectedData
}

// tslint:disable-next-line: component-selector
@Component({ selector: 'dxo-grouping', template: '' })
export class DxoGroupingTestDoubleComponent {
 @Input() contextMenuEnabled;
 @Input() autoExpandAll;
 @Input() expandMode
}

// tslint:disable-next-line: component-selector
@Component({ selector: 'dxo-group-panel', template: '' })
export class DxoGroupPanelTestDoubleComponent {
 @Input() visible;
}

// tslint:disable-next-line: component-selector
@Component({ selector: 'dxo-summary', template: '' })
export class DxoSummaryTestDoubleComponent {
}

// tslint:disable-next-line:component-selector
@Component({ selector: 'dxi-group-item', template: '' })
export class DxiGroupItemTestDoubleComponent {
  @Input() column;
  @Input() summaryType;
  @Input() displayFormat;
  @Input() showInGroupFooter;
  @Input() alignByColumn;
  @Input() customizeText;

}

// tslint:disable-next-line: component-selector
@Component({ selector: 'dxo-format', template: '' })
export class DxoFormatTestDoubleComponent {
  @Input() type;
  @Input() precision;
}

// tslint:disable-next-line:component-selector
@Component({ selector: 'dxo-scrolling', template: '' })
export class DxoScrollingTestDoubleComponent {
  @Input() mode;
}

