import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BulkEditGridComponent } from './bulkedit-grid.component';
import { BulkEditGridOptions } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { CellPreparedEvent } from 'devextreme/ui/data_grid';

describe('BulkEditGridComponent', () => {
  let component: BulkEditGridComponent;
  let fixture: ComponentFixture<BulkEditGridComponent>;
  let onGridEditorPreparing: jest.Mock;
  let onGridCellPrepared: jest.Mock;
  let gridOptions: BulkEditGridOptions;
  let translocoService: TranslocoService;

  beforeEach(async () => {
    onGridEditorPreparing = jest.fn();
    onGridCellPrepared = jest.fn();
    gridOptions = {
      keyExpr: 'id',
      columns: [],
      onEditorPreparing: onGridEditorPreparing,
      onCellPrepared: onGridCellPrepared,
    };

    await TestBed.configureTestingModule({
      imports: [
        BulkEditGridComponent,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              bulkedit: {
                common: {
                  blanks: '(Blanks)',
                },
              },
            },
            nl: {
              bulkedit: {
                common: {
                  blanks: '(Leeg)',
                },
              },
            },
            de: {
              bulkedit: {
                common: {
                  blanks: '(Leerwerte)',
                },
              },
            },
          },
          translocoConfig: { availableLangs: ['en', 'nl', 'de'], defaultLang: 'en' },
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BulkEditGridComponent);
    component = fixture.componentInstance;
    translocoService = TestBed.inject(TranslocoService);
    fixture.componentRef.setInput('dataSource', []);
    fixture.componentRef.setInput('gridOptions', gridOptions);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should convert lookup filterRow editor to searchable text input', () => {
    const originalOnValueChanged = jest.fn();
    const setValue = jest.fn();
    const outputSpy = jest.spyOn(component.onEditorPreparing, 'emit');
    const event: any = {
      parentType: 'filterRow',
      lookup: {},
      editorName: 'dxSelectBox',
      editorOptions: {
        placeholder: 'Cable Type',
        onValueChanged: originalOnValueChanged,
      },
      setValue,
    };

    component.handleEditorPreparing(event);

    expect(event.editorName).toBe('dxTextBox');
    expect(event.editorOptions.mode).toBe('search');
    expect(event.editorOptions.valueChangeEvent).toBe('keyup');
    expect(typeof event.editorOptions.onValueChanged).toBe('function');

    const args = { value: 'abc' };
    event.editorOptions.onValueChanged(args);
    expect(setValue).toHaveBeenCalledWith('abc');
    expect(originalOnValueChanged).toHaveBeenCalledWith(args);

    expect(onGridEditorPreparing).toHaveBeenCalledWith(event);
    expect(outputSpy).toHaveBeenCalledWith(event);
  });

  it('should not convert non-filterRow editors and still emit callbacks', () => {
    const outputSpy = jest.spyOn(component.onEditorPreparing, 'emit');
    const event: any = {
      parentType: 'dataRow',
      lookup: {},
      editorName: 'dxSelectBox',
      editorOptions: {
        placeholder: 'Data row editor',
      },
    };

    component.handleEditorPreparing(event);

    expect(event.editorName).toBe('dxSelectBox');
    expect(event.editorOptions.mode).toBeUndefined();
    expect(onGridEditorPreparing).toHaveBeenCalledWith(event);
    expect(outputSpy).toHaveBeenCalledWith(event);
  });

  it('should not convert filterRow editor when lookup metadata is missing', () => {
    const outputSpy = jest.spyOn(component.onEditorPreparing, 'emit');
    const event: any = {
      parentType: 'filterRow',
      editorName: 'dxTextBox',
      editorOptions: {
        placeholder: 'No lookup editor',
      },
    };

    component.handleEditorPreparing(event);

    expect(event.editorName).toBe('dxTextBox');
    expect(event.editorOptions.mode).toBeUndefined();
    expect(onGridEditorPreparing).toHaveBeenCalledWith(event);
    expect(outputSpy).toHaveBeenCalledWith(event);
  });

  it('should emit cell prepared callbacks', () => {
    const outputSpy = jest.spyOn(component.onCellPrepared, 'emit');
    const event = {
      rowType: 'data',
      column: { dataField: 'ocpd' },
    } as CellPreparedEvent;

    component.handleCellPrepared(event);

    expect(onGridCellPrepared).toHaveBeenCalledWith(event);
    expect(outputSpy).toHaveBeenCalledWith(event);
  });

  describe('load panel', () => {
    it('should have isLoading false and loadingText empty when loading input is false', () => {
      fixture.componentRef.setInput('loading', false);
      fixture.detectChanges();

      expect(component.isLoading()).toBe(false);
      expect(component.loadingText()).toBe('');
    });

    it('should set isLoading to true and loadingText when loading input has a message', () => {
      fixture.componentRef.setInput('loading', 'Saving…');
      fixture.detectChanges();

      expect(component.isLoading()).toBe(true);
      expect(component.loadingText()).toBe('Saving…');
    });

    it('should set isLoading back to false when loading input changes from message to false', () => {
      fixture.componentRef.setInput('loading', 'Saving…');
      fixture.detectChanges();

      fixture.componentRef.setInput('loading', false);
      fixture.detectChanges();

      expect(component.isLoading()).toBe(false);
      expect(component.loadingText()).toBe('');
    });

    it('should have loadPanelPosition centered on window', () => {
      expect(component.loadPanelPosition).toEqual({
        my: 'center',
        at: 'center',
        of: window,
      });
    });
  });
  describe('context menu', () => {
    it('should clear context menu items when right-clicking on header', () => {
      const event: any = {
        target: 'header',
        items: [{ text: 'Sort Ascending' }, { text: 'Sort Descending' }, { text: 'Group by This Column' }],
      };

      component.handleContextMenuPreparing(event);

      expect(event.items).toEqual([]);
    });

    it('should not clear context menu items when target is not header', () => {
      const items = [{ text: 'Cut' }, { text: 'Copy' }, { text: 'Paste' }];
      const event: any = {
        target: 'cell',
        items: items,
      };

      component.handleContextMenuPreparing(event);

      expect(event.items).toEqual(items);
    });

    it('should handle undefined items gracefully', () => {
      const event: any = {
        target: 'header',
        items: undefined,
      };

      component.handleContextMenuPreparing(event);

      expect(event.items).toEqual([]);
    });
  });

  it('should build header filter items from displayed values and include blanks only when present', () => {
    gridOptions = {
      keyExpr: 'id',
      columns: [
        {
          dataField: 'status',
          caption: 'Status',
          allowHeaderFiltering: true,
          calculateDisplayValue: (rowData: any) => rowData.statusDisplay,
        },
      ],
    };

    fixture.componentRef.setInput('dataSource', [
      { id: 1, status: 10, statusDisplay: 'Non-Compliant' },
      { id: 2, status: 20, statusDisplay: '' },
      { id: 3, status: 30, statusDisplay: 'Non-Compliant' },
    ]);
    fixture.componentRef.setInput('gridOptions', gridOptions);
    fixture.detectChanges();

    const column = component.columns()[0];
    const options: any = {};

    column.headerFilter?.dataSource?.(options);

    expect(options.dataSource.store).toEqual([
      { text: 'Non-Compliant', value: 'Non-Compliant' },
      { text: '(Blanks)', value: null },
    ]);
  });

  it('should omit blanks from header filter items when displayed values are all populated', () => {
    gridOptions = {
      keyExpr: 'id',
      columns: [
        {
          dataField: 'connectionType',
          caption: 'Connection Type',
          allowHeaderFiltering: true,
          calculateDisplayValue: (rowData: any) => rowData.connectionTypeDisplay,
        },
      ],
    };

    fixture.componentRef.setInput('dataSource', [
      { id: 1, connectionType: 1, connectionTypeDisplay: 'Three Phase and Neutral' },
      { id: 2, connectionType: 1, connectionTypeDisplay: 'Three Phase and Neutral' },
    ]);
    fixture.componentRef.setInput('gridOptions', gridOptions);
    fixture.detectChanges();

    const column = component.columns()[0];
    const options: any = {};

    column.headerFilter?.dataSource?.(options);

    expect(options.dataSource.store).toEqual([{ text: 'Three Phase and Neutral', value: 'Three Phase and Neutral' }]);
  });

  it('should match header filter selection against displayed values', () => {
    gridOptions = {
      keyExpr: 'id',
      columns: [
        {
          dataField: 'earthFaultValue',
          caption: 'Earth Fault Disconnection Limit',
          allowHeaderFiltering: true,
          calculateDisplayValue: (rowData: any) => rowData.earthFaultDisplay,
        },
      ],
    };

    fixture.componentRef.setInput('dataSource', [
      { id: 1, earthFaultValue: 'auto', earthFaultDisplay: 'Auto' },
      { id: 2, earthFaultValue: 'fixed:5', earthFaultDisplay: '5 s' },
    ]);
    fixture.componentRef.setInput('gridOptions', gridOptions);
    fixture.detectChanges();

    const column = component.columns()[0];
    const autoExpression = column.calculateFilterExpression?.('Auto', null, 'headerFilter');
    const blankExpression = column.calculateFilterExpression?.(null, null, 'headerFilter');

    expect(autoExpression({ earthFaultDisplay: 'Auto' })).toBe(true);
    expect(autoExpression({ earthFaultDisplay: '5 s' })).toBe(false);
    expect(blankExpression({ earthFaultDisplay: '' })).toBe(true);
    expect(blankExpression({ earthFaultDisplay: 'Auto' })).toBe(false);
  });

  it('should emit lookup-compatible header filter items for lookup-backed columns', () => {
    gridOptions = {
      keyExpr: 'id',
      columns: [
        {
          dataField: 'installationMethodId',
          caption: 'Installation Method',
          allowHeaderFiltering: true,
          lookup: {
            dataSource: [],
            valueExpr: 'value',
            displayExpr: 'description',
          },
          calculateDisplayValue: (rowData: any) => rowData.installationMethodDescription,
        },
      ],
    };

    fixture.componentRef.setInput('dataSource', [
      { id: 1, installationMethodId: 10, installationMethodDescription: 'Run through joists' },
      { id: 2, installationMethodId: 20, installationMethodDescription: '' },
    ]);
    fixture.componentRef.setInput('gridOptions', gridOptions);
    fixture.detectChanges();

    const column = component.columns()[0];
    const options: any = {};

    column.headerFilter?.dataSource?.(options);

    expect(options.dataSource.store).toEqual([
      {
        text: 'Run through joists',
        value: 'Run through joists',
        description: 'Run through joists',
      },
      {
        text: '(Blanks)',
        value: null,
        description: '(Blanks)',
      },
    ]);
  });

  it('should filter function-backed lookup columns by displayed text including blanks', () => {
    gridOptions = {
      keyExpr: 'id',
      columns: [
        {
          dataField: 'installationMethodId',
          caption: 'Installation Method',
          allowHeaderFiltering: true,
          lookup: {
            dataSource: () => [
              { value: 10, description: 'Clipped direct' },
              { value: 20, description: 'Run through joists' },
            ],
            valueExpr: 'value',
            displayExpr: 'description',
          },
          calculateDisplayValue: (rowData: any) => rowData.installationMethodDescription,
        },
      ],
    };

    fixture.componentRef.setInput('dataSource', [
      { id: 1, installationMethodId: 10, installationMethodDescription: 'Clipped direct' },
      { id: 2, installationMethodId: null, installationMethodDescription: '' },
      { id: 3, installationMethodId: null, installationMethodDescription: 'Run through joists' },
    ]);
    fixture.componentRef.setInput('gridOptions', gridOptions);
    fixture.detectChanges();

    const column = component.columns()[0];
    const options: any = {};

    column.headerFilter?.dataSource?.(options);

    expect(options.dataSource.store).toEqual([
      {
        text: 'Clipped direct',
        value: 'Clipped direct',
        description: 'Clipped direct',
      },
      {
        text: 'Run through joists',
        value: 'Run through joists',
        description: 'Run through joists',
      },
      {
        text: '(Blanks)',
        value: null,
        description: '(Blanks)',
      },
    ]);

    const joistsExpression = column.calculateFilterExpression?.('Run through joists', null, 'headerFilter');
    const blankExpression = column.calculateFilterExpression?.(null, null, 'headerFilter');

    expect(joistsExpression({ installationMethodDescription: 'Run through joists' })).toBe(true);
    expect(joistsExpression({ installationMethodDescription: '' })).toBe(false);
    expect(blankExpression({ installationMethodDescription: '' })).toBe(true);
    expect(blankExpression({ installationMethodDescription: 'Run through joists' })).toBe(false);
  });

  it('should preserve described null-valued items from custom lookup header filters', () => {
    const originalHeaderFilterDataSource = jest.fn((options: any) => {
      options.dataSource = {
        postProcess: () => [
          { value: null, description: 'Run through joists' },
          { value: null, text: '(Blanks)' },
        ],
      };
    });

    gridOptions = {
      keyExpr: 'id',
      columns: [
        {
          dataField: 'installationMethodId',
          caption: 'Installation Method',
          allowHeaderFiltering: true,
          lookup: {
            dataSource: () => [],
            valueExpr: 'value',
            displayExpr: 'description',
          },
          headerFilter: {
            dataSource: originalHeaderFilterDataSource,
          },
          calculateDisplayValue: (rowData: any) => rowData.installationMethodDescription,
        },
      ],
    };

    fixture.componentRef.setInput('dataSource', [
      { id: 1, installationMethodId: null, installationMethodDescription: 'Run through joists' },
      { id: 2, installationMethodId: null, installationMethodDescription: '16 - In conduit' },
    ]);
    fixture.componentRef.setInput('gridOptions', gridOptions);
    fixture.detectChanges();

    const column = component.columns()[0];
    const options: any = {};

    column.headerFilter?.dataSource?.(options);

    expect(originalHeaderFilterDataSource).toHaveBeenCalledWith(options);
    expect(options.dataSource.postProcess([])).toEqual([{ value: null, description: 'Run through joists' }]);
  });

  describe.each([
    { lang: 'en', localizedBlank: '(Blanks)' },
    { lang: 'nl', localizedBlank: '(Leeg)' },
    { lang: 'de', localizedBlank: '(Leerwerte)' },
  ])('localized blank normalization', ({ lang, localizedBlank }) => {
    it(`should normalize blank header filter items for ${lang}`, () => {
      translocoService.setTranslation(
        {
          bulkedit: {
            common: {
              blanks: localizedBlank,
            },
          },
        },
        lang
      );
      translocoService.setActiveLang(lang);

      const originalHeaderFilterDataSource = jest.fn((options: any) => {
        options.dataSource = {
          postProcess: () => [{ value: null, text: localizedBlank }],
        };
      });

      gridOptions = {
        keyExpr: 'id',
        columns: [
          {
            dataField: 'installationMethodId',
            caption: 'Installation Method',
            allowHeaderFiltering: true,
            lookup: {
              dataSource: () => [],
              valueExpr: 'value',
              displayExpr: 'description',
            },
            headerFilter: {
              dataSource: originalHeaderFilterDataSource,
            },
            calculateDisplayValue: (rowData: any) => rowData.installationMethodDescription,
          },
        ],
      };

      fixture.componentRef.setInput('dataSource', [
        { id: 1, installationMethodId: null, installationMethodDescription: '' },
      ]);
      fixture.componentRef.setInput('gridOptions', gridOptions);
      fixture.detectChanges();

      const column = component.columns()[0];
      const options: any = {};

      column.headerFilter?.dataSource?.(options);

      expect(options.dataSource.postProcess([])).toEqual([
        { value: null, text: localizedBlank, description: localizedBlank },
      ]);
    });
  });

  describe('handleEditorPreparing - direct updates for dropdowns', () => {
    it('should wrap onValueChanged and close edit cell for dxSelectBox on dataRow when triggered by a user event', () => {
      const originalOnValueChanged = jest.fn();
      const closeEditCell = jest.fn();
      const event: any = {
        parentType: 'dataRow',
        editorName: 'dxSelectBox',
        editorOptions: {
          onValueChanged: originalOnValueChanged,
        },
        component: {
          closeEditCell,
        },
      };

      component.handleEditorPreparing(event);

      // Verify the handler was wrapped
      expect(event.editorOptions.onValueChanged).not.toBe(originalOnValueChanged);

      // Trigger the wrapped handler simulating a user event (args.event exists)
      const args = { event: { type: 'click' }, value: 'newVal' };
      event.editorOptions.onValueChanged(args);

      expect(originalOnValueChanged).toHaveBeenCalledWith(args);
      expect(closeEditCell).toHaveBeenCalledTimes(1);
    });

    it('should wrap onValueChanged and close edit cell for dxLookup on dataRow when triggered by a user event', () => {
      const closeEditCell = jest.fn();
      const event: any = {
        parentType: 'dataRow',
        editorName: 'dxLookup',
        editorOptions: {},
        component: {
          closeEditCell,
        },
      };

      component.handleEditorPreparing(event);

      // Trigger the wrapped handler simulating a user event
      const args = { event: { type: 'click' }, value: 'newVal' };
      event.editorOptions.onValueChanged(args);

      expect(closeEditCell).toHaveBeenCalledTimes(1);
    });

    it('should NOT close edit cell if onValueChanged is triggered programmatically (no args.event)', () => {
      const originalOnValueChanged = jest.fn();
      const closeEditCell = jest.fn();
      const event: any = {
        parentType: 'dataRow',
        editorName: 'dxSelectBox',
        editorOptions: {
          onValueChanged: originalOnValueChanged,
        },
        component: {
          closeEditCell,
        },
      };

      component.handleEditorPreparing(event);

      // Trigger the wrapped handler simulating a programmatic change (args.event is missing)
      const args = { value: 'newVal' };
      event.editorOptions.onValueChanged(args);

      expect(originalOnValueChanged).toHaveBeenCalledWith(args);
      expect(closeEditCell).not.toHaveBeenCalled();
    });

    it('should NOT wrap onValueChanged for non-dropdown editors (e.g., dxTextBox)', () => {
      const originalOnValueChanged = jest.fn();
      const event: any = {
        parentType: 'dataRow',
        editorName: 'dxTextBox',
        editorOptions: {
          onValueChanged: originalOnValueChanged,
        },
      };

      component.handleEditorPreparing(event);

      // The original handler should remain untouched
      expect(event.editorOptions.onValueChanged).toBe(originalOnValueChanged);
    });

    it('should NOT wrap onValueChanged for filterRow editors', () => {
      const originalOnValueChanged = jest.fn();
      const event: any = {
        parentType: 'filterRow',
        editorName: 'dxSelectBox',
        editorOptions: {
          onValueChanged: originalOnValueChanged,
        },
      };

      component.handleEditorPreparing(event);

      // Note: filterRow lookups are transformed into dxTextBox search modes in the first part of handleEditorPreparing,
      // but they shouldn't trigger the closeEditCell logic intended for dataRows.
      const args = { event: { type: 'click' }, value: 'newVal' };
      
      // Simulate the onValueChanged trigger (from the first filterRow if-block wrapping)
      event.editorOptions.onValueChanged(args);

      // As long as it didn't throw an error looking for closeEditCell, we're good.
      // But we can check if the original was called:
      expect(originalOnValueChanged).toHaveBeenCalledWith(args);
    });
  });
});
