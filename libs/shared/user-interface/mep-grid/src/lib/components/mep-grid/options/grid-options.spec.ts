import { defaultEditingOptions } from './editing-options';
import { defaultFilterOptions } from './filter-options';
import { createGridOptions } from './grid-options';
import { defaultGroupingOptions } from './grouping-options';
import { defaultGroupPanelOptions } from './group-panel-options';
import { defaultKeyboardNavigationOptions } from './keyboard-navigation-options';
import { defaultPagingOptions } from './paging-options';
import { defaultScrollOptions } from './scroll-options';
import { defaultSelectionOptions } from './selection-options';
import { defaultStateStoreOptions } from './state-store-options';
import { defaultToolbarOptions } from './toolbar-options';
import { TemplateRef } from '@angular/core';

describe('createGridOptions', () => {
  it('should validate that column options have been specified', () => {
    expect(() => createGridOptions({})).toThrow();
  });

  it('should provide default grid options', () => {
    const options = createGridOptions({
      columns: <any>[{}],
    });
    expect(options.dataSource).toEqual([]);
    expect(options.allowColumnReordering).toEqual(true);
    expect(options.allowColumnResizing).toEqual(true);
    expect(options.columnAutoWidth).toEqual(true);
    expect(options.columns).toEqual(<any>[{}]);
    expect(options.editing).toEqual(defaultEditingOptions);
    expect(options.height).toEqual('100%');
    expect(options.filterRow).toEqual(defaultFilterOptions);
    expect(options.hoverStateEnabled).toEqual(true);
    expect(options.noDataText).toEqual(undefined);
    expect(options.paging).toEqual(defaultPagingOptions);
    expect(options.remoteOperations).toEqual(false);
    expect(options.selection).toEqual(defaultSelectionOptions);
    expect(options.showBorders).toEqual(true);
    expect(options.showColumnHeaders).toEqual(true);
    expect(options.scrolling).toEqual(defaultScrollOptions);
    expect(options.sorting).toEqual({ mode: 'none' });
    expect(options.visible).toEqual(true);
    expect(options.onContentReady).toEqual(undefined);
    expect(options.stateStoring).toEqual(defaultStateStoreOptions);
    expect(options.extensionMethods).toEqual(undefined);
    expect(options.onContentReady).toBeUndefined();
    expect(options.onEditorPreparing).toBeUndefined();
    expect(options.grouping).toEqual(defaultGroupingOptions);
    expect(options.groupPanel).toEqual(defaultGroupPanelOptions);
    expect(options.wordWrapEnabled).toEqual(true);
    expect(options.columnResizingMode).toEqual('widget');
    expect(options.toolbarOptions).toEqual(defaultToolbarOptions);
    expect(options.keyboardNavigation).toEqual(defaultKeyboardNavigationOptions);
    expect(options.columnMinWidth).toEqual(16);
    expect(options.noDataInfoGraphic).toEqual(undefined);
    expect(options.showSelectedItemsCount).toEqual(false);
    expect(options.useSummaryTotalCount).toEqual(false);
    expect(options.showFiltersCount).toEqual(false);
    expect(options.showColumnHeaderTooltips).toEqual(false);
    expect(options.disableCellEditor).toEqual(undefined);
    expect(options.showContextMenu).toEqual(false);
    expect(options.showSortMenuItems).toEqual(false);
  });

  it('should maintain configured column options over their defaults', () => {
    const onContentReady = (event) => {};
    const onEditorPreparing = (event) => {};
    const buttonAction = () => {};
    const disableCellEditor = (dataField: string, rowIndex: number, rowData: any) => true;
    const mockMessageTemplate = {} as TemplateRef<any>;

    const options = createGridOptions({
      dataSource: [{}],
      columns: <any>[{}],
      allowColumnReordering: false,
      allowColumnResizing: false,
      columnAutoWidth: false,
      hoverStateEnabled: false,
      height: '50%',
      keyExpr: 'key',
      noDataText: 'no-data',
      remoteOperations: true,
      showBorders: false,
      showColumnHeaders: false,
      sorting: null,
      visible: false,
      onContentReady: onContentReady,
      onEditorPreparing: onEditorPreparing,
      wordWrapEnabled: true,
      columnResizingMode: 'widget',
      summary: {
        totalItems: [],
        groupItems: [],
      },
      columnMinWidth: 20,
      noDataInfoGraphic: {
        imageSrc: '',
        title: 'No Data',
        message: '',
        messageTemplate: mockMessageTemplate,
        showOnlyOnInitialLoad: true,
        buttonText: 'Click Me',
        buttonAction: buttonAction,
      },
      showSelectedItemsCount: true,
      useSummaryTotalCount: true,
      showFiltersCount: true,
      showColumnHeaderTooltips: true,
      disableCellEditor: disableCellEditor,
      showContextMenu: true,
      showSortMenuItems: true,
    });

    expect(options.dataSource).toEqual([{}]);
    expect(options.allowColumnReordering).toEqual(false);
    expect(options.allowColumnResizing).toEqual(false);
    expect(options.columnAutoWidth).toEqual(false);
    expect(options.columns).toEqual(<any>[{}]);
    expect(options.editing).toEqual(defaultEditingOptions);
    expect(options.height).toEqual('50%');
    expect(options.hoverStateEnabled).toEqual(false);
    expect(options.keyExpr).toEqual('key');
    expect(options.noDataText).toEqual('no-data');
    expect(options.paging).toEqual(defaultPagingOptions);
    expect(options.remoteOperations).toEqual(true);
    expect(options.selection).toEqual(defaultSelectionOptions);
    expect(options.showBorders).toEqual(false);
    expect(options.showColumnHeaders).toEqual(false);
    expect(options.scrolling).toEqual(defaultScrollOptions);
    expect(options.sorting).toEqual(null);
    expect(options.visible).toEqual(false);
    expect(options.onContentReady).toEqual(onContentReady);
    expect(options.stateStoring).toEqual(defaultStateStoreOptions);
    expect(options.onEditorPreparing).toEqual(onEditorPreparing);
    expect(options.wordWrapEnabled).toEqual(true);
    expect(options.columnResizingMode).toEqual('widget');
    expect(options.summary).toEqual({
      totalItems: [],
      groupItems: [],
    });
    expect(options.columnMinWidth).toEqual(20);
    expect(options.noDataInfoGraphic).toEqual({
      imageSrc: '',
      title: 'No Data',
      message: '',
      messageTemplate: mockMessageTemplate,
      showOnlyOnInitialLoad: true,
      buttonText: 'Click Me',
      buttonAction: buttonAction,
    });
    expect(options.showSelectedItemsCount).toEqual(true);
    expect(options.useSummaryTotalCount).toEqual(true);
    expect(options.showFiltersCount).toEqual(true);
    expect(options.showColumnHeaderTooltips).toEqual(true);
    expect(options.disableCellEditor).toEqual(disableCellEditor);
    expect(options.showContextMenu).toEqual(true);
    expect(options.showSortMenuItems).toEqual(true);
  });
});
