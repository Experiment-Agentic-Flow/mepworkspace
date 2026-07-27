import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsTagsGridComponent } from './wbs-tags-grid.component';
import { CUSTOM_ELEMENTS_SCHEMA, Component, signal, provideZoneChangeDetection } from '@angular/core';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@jsverse/transloco';
import { DxDataGridComponent } from 'devextreme-angular';
import dxDataGrid from 'devextreme/ui/data_grid';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { MEPDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';

describe('WbsTagsGridComponent', () => {
  let fixture: ComponentFixture<WbsTagsGridComponent>;
  let component: WbsTagsGridComponent;
  let dialogServiceStub: MepDialogService;

  @Component({
    selector: 'mep-grid',
    standalone: true,
  })
  class MepGridComponentStub {}

  beforeEach(async () => {
    const translocoServiceStub: TranslocoService = <any>{
      translateObject() {
        return {};
      },
      translate(item) {
        return item;
      },
      getActiveLang() {
        return '';
      },
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    };

    dialogServiceStub = MockService(MepDialogService, {
      customDialog: () => ({
        afterClosed$: EMPTY,
      }),
    });

    await TestBed.configureTestingModule({
      imports: [WbsTagsGridComponent],
      providers: [
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: MepDialogService, useFactory: () => dialogServiceStub },
        provideZoneChangeDetection(),
      ],
      declarations: [MockComponent(MEPGridComponent), MockComponent(MepToolbarComponent)],
    }).compileComponents();
    TestBed.overrideComponent(WbsTagsGridComponent, {
      set: {
        imports: [MepGridComponentStub],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
      },
    });
  });

  function initializeComponent(withDetectChanges = true) {
    fixture = TestBed.createComponent(WbsTagsGridComponent);
    component = fixture.componentInstance;

    component.gridOptions = (<any>{
      columns: [],
      editing: {
        mode: 'cell',
      },
      selection: {
        showRowSelector: undefined,
      },
      toolbarOptions: {
        visible: false,
        items: [
          {
            disableItem$: of(false),
            tooltipText$: of(''),
          },
        ],
      },
      dataSource: <any>{},
    }) as MEPGridOptions as MEPGridOptions;
    if (withDetectChanges) fixture.detectChanges();

    component.mepGrid = <any>{
      dxGrid: <any>{
        instance: MockService(dxDataGrid, {
          getRowIndexByKey: jest.fn(),
          deleteRow: jest.fn(),
          cancelEditData: jest.fn(),
        }),
      },
    };
  }

  function getMockDxDataGrid() {
    return {
      instance: MockService(dxDataGrid, {
        addRow: jest.fn(),
        cancelEditData: jest.fn(),
        refresh: jest.fn(),
        deselectAll: jest.fn(),
      }),
    } as DxDataGridComponent;
  }

  it('should create', () => {
    initializeComponent();

    expect(component).toBeTruthy();
  });

  it('should set delete button as the first item in toolbarItems', () => {
    initializeComponent();

    fixture.detectChanges();

    component.ngOnInit();

    expect(component.gridOptions.toolbarOptions.items[0]).toEqual(
      expect.objectContaining({
        id: 'deleteWbsTag',
        location: 'after',
        showPopupOnClick: false,
        template: 'deleteAction',
      })
    );
  });

  it('should set create tag button as the second item in toolbarItems', () => {
    initializeComponent();

    expect(component.gridOptions.toolbarOptions.items[1]).toEqual(
      expect.objectContaining({
        id: 'createWbsTag',
        template: 'createAction',
        location: 'after',
        text: 'wbs.grid.toolbar.createTag',
      })
    );
  });

  it('should deselect all rows and add a new row when the create tag button is clicked', () => {
    initializeComponent();
    component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
    component.gridOptions.toolbarOptions.items.find((item) => item.id === 'createWbsTag').itemClicked({});

    expect(component.mepGrid.dxGrid.instance.addRow).toHaveBeenCalled();
    expect(component.mepGrid.dxGrid.instance.deselectAll).toHaveBeenCalled();
  });

  describe('refreshDataSource', () => {
    it('should refresh the underlying dxDataGrid instance', () => {
      initializeComponent();
      component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;

      component.refreshDataSource();

      expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
    });

    it('should not throw when the grid is not yet available', () => {
      initializeComponent();
      component.mepGrid = undefined;

      expect(() => component.refreshDataSource()).not.toThrow();
    });
  });

  describe('Disable create tag', () => {
    it('should set createTagDisabled$ to false by default', () => {
      initializeComponent();
      expect(component.createTagDisabled$.value).toEqual(false);
    });

    it('should set createTagDisabled$ to false when onEditCanceled is called', () => {
      initializeComponent();
      component.gridOptions.onEditCanceled({} as any);

      expect(component.createTagDisabled$.value).toEqual(false);
    });

    it('should set createTagDisabled$ to true when onEditingStart is called', () => {
      initializeComponent();
      component.gridOptions.onEditingStart({} as any);

      expect(component.createTagDisabled$.value).toEqual(true);
    });

    it('should set createTagDisabled$ to false when onSaved is called', () => {
      initializeComponent();
      component.gridOptions.onSaved({} as any);

      expect(component.createTagDisabled$.value).toEqual(false);
    });
  });

  describe('No data infographic', () => {
    it('should set a translate no data infographic title', () => {
      initializeComponent();

      expect(component.gridOptions.noDataInfoGraphic.title).toEqual('wbs.grid.noItems');
    });

    it('should set a translate no data infographic message', () => {
      initializeComponent();

      expect(component.gridOptions.noDataInfoGraphic.message).toEqual('wbs.grid.noItemsDescription');
    });

    it('should configure no data infographic to show always', () => {
      initializeComponent();

      expect(component.gridOptions.noDataInfoGraphic.showOnlyOnInitialLoad).toBeFalsy();
    });
  });

  describe('Delete button', () => {
    it('should be disabled if there is no selection', (done) => {
      const fixture = TestBed.createComponent(WbsTagsGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = {
        selection: {
          showRowSelector: undefined,
        },
        toolbarOptions: {
          visible: false,
          items: [
            {
              disableItem$: of(false),
            },
          ],
        },
      } as MEPGridOptions;

      fixture.detectChanges();

      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            getRowIndexByKey: jest.fn(),
          },
        },
      };

      component.onSelectionChanged(null);
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disable) => {
        expect(disable).toEqual(true);
        done();
      });
    });

    it('should be enabled if there is a selection', (done) => {
      initializeComponent();

      fixture.detectChanges();

      component.onSelectionChanged({
        selectedRowsData: [{ id: '1', name: 'test', forestId: '1', treeId: '1' }] as any,
      });
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disable) => {
        expect(disable).toEqual(false);
        done();
      });
    });

    it('should have a tooltip when enabled', (done) => {
      const translateService = TestBed.inject(TranslocoService);
      jest.spyOn(translateService, 'translate');

      const fixture = TestBed.createComponent(WbsTagsGridComponent);
      const component = fixture.componentInstance;

      component.gridOptions = {
        selection: {
          showRowSelector: undefined,
        },
        toolbarOptions: {
          visible: false,
          items: [
            {
              tooltipText$: of(''),
            },
          ],
        },
      } as MEPGridOptions;

      fixture.detectChanges();

      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            getRowIndexByKey: jest.fn(),
          },
        },
      };

      component.onSelectionChanged({
        selectedRowsData: [{ id: '1', name: 'test', forestId: '1', treeId: '1' }] as any,
      });
      component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe((tooltipText) => {
        expect(tooltipText).toEqual('wbs.deleteTag');
        done();
      });
    });

    it('should have a tooltip when disabled', (done) => {
      const translateService = TestBed.inject(TranslocoService);
      jest.spyOn(translateService, 'translate');

      const fixture = TestBed.createComponent(WbsTagsGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = {
        selection: {
          showRowSelector: undefined,
        },
        toolbarOptions: {
          visible: false,
          items: [
            {
              tooltipText$: of(''),
            },
          ],
        },
      } as MEPGridOptions;

      fixture.detectChanges();

      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            getRowIndexByKey: jest.fn(),
          },
        },
      };

      component.onSelectionChanged(null);
      component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe((tooltipText) => {
        expect(tooltipText).toEqual('wbs.selectTagToDelete');
        done();
      });
    });
  });

  [
    { data: { isCellEditing: true, event: <any>{ selectedRowsData: [<any>{}] } }, expected: true },
    { data: { isCellEditing: false, event: <any>{ selectedRowsData: [<any>{}] } }, expected: false },
  ].forEach((testData) => {
    it(`should set disableDeleteTag to ${testData.expected} when isCellEditing is ${testData.data.isCellEditing} and a row is selected on onSelectionChanged`, () => {
      initializeComponent();

      fixture.detectChanges();
      component.isCellEditing = testData.data.isCellEditing;

      jest.spyOn(component, 'onSelectionChanged');
      jest.spyOn(component.disableDeleteTag$, 'next');

      component.gridOptions.onSelectionChanged(testData.data.event);

      expect(component.onSelectionChanged).toHaveBeenCalled();
      expect(component.disableDeleteTag$.next).toHaveBeenCalledWith(testData.expected);
    });
  });

  [
    { data: { isCellEditing: true, event: <any>{ selectedRowsData: [] } }, expected: true },
    { data: { isCellEditing: true, event: null }, expected: true },
    { data: { isCellEditing: false, event: <any>{ selectedRowsData: [] } }, expected: true },
    { data: { isCellEditing: false, event: null }, expected: true },
  ].forEach((testData) => {
    it(`should set disableDeleteTag$ to true when isCellEditing is ${testData.data.isCellEditing} and a row is not selected on onSelectionChanged`, () => {
      initializeComponent();

      fixture.detectChanges();
      component.isCellEditing = testData.data.isCellEditing;

      jest.spyOn(component, 'onSelectionChanged');
      jest.spyOn(component.disableDeleteTag$, 'next');

      component.gridOptions.onSelectionChanged(testData.data.event);

      expect(component.onSelectionChanged).toHaveBeenCalled();
      expect(component.disableDeleteTag$.next).toHaveBeenCalledWith(true);
    });
  });

  describe('onEditingStart', () => {
    it('should return if the id on the data event is defined', () => {
      initializeComponent(true);

      jest.spyOn(component, 'onEditingStart');
      jest.spyOn(component.disableDeleteTag$, 'next');
      jest.spyOn(component.createTagDisabled$, 'next');

      component.gridOptions.onEditingStart(<any>{ data: { id: '11' } });

      expect(component.onEditingStart).toHaveBeenCalled();
      expect(component.disableDeleteTag$.next).not.toHaveBeenCalled();
      expect(component.createTagDisabled$.next).not.toHaveBeenCalled();
      expect(component.isCellEditing).toBeFalsy();
    });

    it('should disable the create toolbar button, enable the delete tag button and set isCellEditing to true when a new row is edited', () => {
      initializeComponent(true);

      jest.spyOn(component, 'onEditingStart');
      jest.spyOn(component.disableDeleteTag$, 'next');
      jest.spyOn(component.createTagDisabled$, 'next');

      component.gridOptions.onEditingStart(<any>{ data: {} });

      expect(component.onEditingStart).toHaveBeenCalled();
      expect(component.disableDeleteTag$.next).toHaveBeenCalledWith(false);
      expect(component.createTagDisabled$.next).toHaveBeenCalledWith(true);
      expect(component.isCellEditing).toEqual(true);
    });
  });

  it('should enable the create button, disable the delete button and set isCellEditing to false when editing is cancelled', () => {
    initializeComponent(true);
    component.isCellEditing = true;

    jest.spyOn(component, 'onEditCanceled');
    jest.spyOn(component.createTagDisabled$, 'next');
    jest.spyOn(component.disableDeleteTag$, 'next');

    component.gridOptions.onEditCanceled(<any>{});

    expect(component.onEditCanceled).toHaveBeenCalled();
    expect(component.createTagDisabled$.next).toHaveBeenCalledWith(false);
    expect(component.disableDeleteTag$.next).toHaveBeenCalledWith(true);
    expect(component.isCellEditing).toEqual(false);
  });

  it('should enable the create button and set isCellEditing to false when the row is saved', () => {
    initializeComponent(true);
    component.isCellEditing = true;

    jest.spyOn(component, 'onSaved');
    jest.spyOn(component.createTagDisabled$, 'next');

    component.gridOptions.onSaved(<any>{});

    expect(component.onSaved).toHaveBeenCalled();
    expect(component.createTagDisabled$.next).toHaveBeenCalledWith(false);
    expect(component.isCellEditing).toEqual(false);
  });

  it('should call customDialog() and deleteRow() when delete button is clicked and there is no active row', () => {
    jest.spyOn(dialogServiceStub, 'customDialog').mockReturnValue({ afterClosed$: of(true) });
    initializeComponent();
    const isNewRowActive = signal(false);
    component.onGridApiReady({ isNewRowActive });

    component.onSelectionChanged({
      selectedRowsData: [{ id: '1', name: 'test', forestId: '1', treeId: '1' }] as any,
    });
    component.gridOptions.toolbarOptions.items.find((item) => item.id === 'deleteWbsTag').itemClicked({});

    expect(dialogServiceStub.customDialog).toHaveBeenCalledWith({
      dialogHeight: 'auto',
      dialogMinHeight: '120px',
      dialogWidth: '445px',
      isCloseDisabled: false,
      message: 'wbs.deleteTagDialogDescription',
      primaryButtonText: 'wbs.yesDeleteTag',
      secondaryButtonText: 'wbs.noCancel',
      title: 'wbs.deleteTag',
      useInnerHTML: true,
    } as MEPDialogOptions);
    expect(component.mepGrid.dxGrid.instance.deleteRow).toHaveBeenCalled();
  });

  it('should call cancelEditData() when delete button is clicked and there is an active row', () => {
    initializeComponent();
    const isNewRowActive = signal(true);
    component.onGridApiReady({ isNewRowActive });

    component.onSelectionChanged({
      selectedRowsData: [{ id: '1', name: 'test', forestId: '1', treeId: '1' }] as any,
    });
    component.gridOptions.toolbarOptions.items.find((item) => item.id === 'deleteWbsTag').itemClicked({});

    expect(component.mepGrid.dxGrid.instance.cancelEditData).toHaveBeenCalled();
  });

  it('should save data when there is an active row', () => {
    initializeComponent();
    const isNewRowActive = signal(true);
    component.onGridApiReady({ isNewRowActive });

    const event = {
      event: {
        stopImmediatePropagation: jest.fn(),
      },
      component: {
        hasEditData: () => {
          return true;
        },
        saveEditData: jest.fn(),
      },
    };

    fixture.detectChanges();

    component.gridOptions.onCellClick(event as any);
    expect(event.event.stopImmediatePropagation).toHaveBeenCalled();
    expect(event.component.saveEditData).toHaveBeenCalled();
  });

  describe('reorderEnabled', () => {
    it('should hide the reorder toolbar item by default (AC7)', () => {
      initializeComponent();

      expect(component.gridOptions.toolbarOptions.reorderItems.isVisible()).toBe(false);
    });

    it('should show the reorder toolbar item when reorderEnabled is true on init', () => {
      fixture = TestBed.createComponent(WbsTagsGridComponent);
      component = fixture.componentInstance;
      component.reorderEnabled = true;
      component.gridOptions = (<any>{
        columns: [],
        editing: { mode: 'cell' },
        selection: { showRowSelector: undefined },
        toolbarOptions: { visible: false, items: [{ disableItem$: of(false), tooltipText$: of('') }] },
        dataSource: <any>{},
      }) as MEPGridOptions;
      fixture.detectChanges();

      expect(component.gridOptions.toolbarOptions.reorderItems.isVisible()).toBe(true);
    });

    it('should update reorder visibility when reorderEnabled changes via ngOnChanges', () => {
      initializeComponent();

      component.reorderEnabled = true;
      component.ngOnChanges({ reorderEnabled: {} as any });

      expect(component.gridOptions.toolbarOptions.reorderItems.isVisible()).toBe(true);
    });

    it('should not update reorder visibility when an unrelated input changes', () => {
      initializeComponent();

      component.ngOnChanges({ gridOptions: {} as any });

      expect(component.gridOptions.toolbarOptions.reorderItems.isVisible()).toBe(false);
    });
  });

  describe('onRowMoved', () => {
    it('should forward the row-moved event emitted by mep-grid', (done) => {
      initializeComponent();

      const rowMove = { itemToMove: { id: '1' }, lowerBoundKey: null, upperBoundKey: '2' };
      component.onRowMoved.subscribe((emitted) => {
        expect(emitted).toEqual(rowMove);
        done();
      });

      component.onRowMoved.emit(rowMove as any);
    });
  });
});
