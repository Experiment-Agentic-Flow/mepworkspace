import { defaultMEPExtensionMethods } from '../extensions/extension-methods';
import { defaultEditingOptions } from './editing-options';
import { createGridOptions, defaultEditorPreparing } from './grid-options';
import { defaultPagingOptions } from './paging-options';
import { defaultScrollOptions } from './scroll-options';
import { defaultSelectionOptions } from './selection-options';
import { defaultStateStoreOptions } from './state-store-options';

describe('createGridOptions', () => {
  it('should validate that column options have been specified', () => {
    expect(() => createGridOptions({})).toThrow();
  });

  it('should provide default grid options', () => {
    const options = createGridOptions({
      columns: <any>[{}]
    });

    expect(options.dataSource).toEqual([]);
    expect(options.allowColumnReordering).toEqual(true);
    expect(options.allowColumnResizing).toEqual(true);
    expect(options.columnAutoWidth).toEqual(true);
    expect(options.columns).toEqual(<any>[{}]);
    expect(options.editing).toEqual(defaultEditingOptions), expect(options.height).toEqual('100%');
    expect(options.hoverStateEnabled).toEqual(true);
    expect(options.keyExpr).toEqual('id');
    expect(options.noDataText).toEqual(undefined);
    expect(options.paging).toEqual(defaultPagingOptions);
    expect(options.remoteOperations).toEqual(false);
    expect(options.selection).toEqual(defaultSelectionOptions);
    expect(options.showBorders).toEqual(true);
    expect(options.showColumnHeaders).toEqual(true);
    expect(options.scrolling).toEqual(defaultScrollOptions);
    expect(options.sorting).toEqual({});
    expect(options.visible).toEqual(true);
    expect(options.onContentReady).toEqual(undefined);
    expect(options.stateStoring).toEqual(defaultStateStoreOptions)
    expect(options.extensionMethods).toEqual(defaultMEPExtensionMethods);
    expect(options.onEditorPreparing).toEqual(defaultEditorPreparing);
  });

  it('should maintain configured column options over their defaults', () => {
    const onContentReady = event => { };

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
      onContentReady: onContentReady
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
    expect(options.stateStoring).toEqual(defaultStateStoreOptions)
    expect(options.extensionMethods).toEqual(defaultMEPExtensionMethods);
    expect(options.onEditorPreparing).toEqual(defaultEditorPreparing);
  });

  describe('defaultEditorPreparing', () => {
    it('should configure focus in event if editorOptions available', () => {
      const options = createGridOptions({
        columns: <any>[{}]
      });
      const event: any = { editorOptions: {} };

      options.onEditorPreparing(event);

      expect(event.editorOptions.onFocusIn).toBeDefined();
    });

    it('should not configure focus in event if editorOptions not available', () => {
      const options = createGridOptions({
        columns: <any>[{}]
      });
      const event: any = {};

      options.onEditorPreparing(event);

      expect(event.editorOptions?.onFocusIn).toBeUndefined();
    });

    it('should select all text when edit the cell', () => {
      const options = createGridOptions({
        columns: <any>[{}]
      });
      const editorPreparingEvent: any = { editorOptions: {} };
      const focusInEvent: any = { element: { querySelector() { } } };
      const cellInput = { select() { } };
      spyOn(cellInput, 'select');
      spyOn(focusInEvent.element, 'querySelector')
        .withArgs('.dx-texteditor-input')
        .and.returnValue(cellInput);

      options.onEditorPreparing(editorPreparingEvent);
      editorPreparingEvent.editorOptions.onFocusIn(focusInEvent);

      expect(cellInput.select).toHaveBeenCalled();
    });

    it('should not select all text when cell not texteditor input or readonly', () => {
      const options = createGridOptions({
        columns: <any>[{}]
      });
      const editorPreparingEvent: any = { editorOptions: {} };
      const focusInEvent: any = { element: { querySelector() { } } };
      const cellInput = { select() { } };
      spyOn(cellInput, 'select');
      spyOn(focusInEvent.element, 'querySelector')
        .withArgs('.dx-texteditor-input')
        .and.returnValue(undefined);

      options.onEditorPreparing(editorPreparingEvent);
      editorPreparingEvent.editorOptions.onFocusIn(focusInEvent);

      expect(cellInput.select).not.toHaveBeenCalled();
    });
  });
});
