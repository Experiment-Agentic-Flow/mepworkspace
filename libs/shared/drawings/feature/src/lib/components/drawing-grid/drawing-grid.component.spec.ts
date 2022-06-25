import { ComponentFixture, fakeAsync, flush, TestBed, waitForAsync } from '@angular/core/testing';
import {
  DxContextMenuDoubleComponent,
  DxPopupTestDoubleComponent,
  DxTemplateTestDoubleDirective,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { FileUploadComponent } from '@hcworkspace/shared/drawings/feature';
import { DrawingGridComponent } from './drawing-grid.component';
import { DrawingsDataAccessConfig, DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { DrawingGridConfig } from './configuration/drawing-grid.config';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { By } from '@angular/platform-browser';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ScalesService } from '../../services/scales.service';
import { ConfirmationDialog, SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { Scale, ScaleType } from '@hcworkspace/data-models/estimate-models';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({ selector: 'dx-file-uploader', template: '' })
class DevExtremeFileUploaderStubComponent {
  @Input() maxFileSize: string;
  @Input() uploadUrl: string;
  @Input() uploadHeaders: { [name: string]: string };
  @Input() allowedFileExtensions: string[];
  @Input() dialogTrigger;

  @Output() onUploaded = new EventEmitter<Event>();
  @Output() onUploadError = new EventEmitter<Event>();
}

describe('DrawingGridComponent', () => {
  let component: DrawingGridComponent;
  let fixture: ComponentFixture<DrawingGridComponent>;
  let drawingsFacade: DrawingsFacade;

  const router: Router = <any>{
    navigate() {},
  };

  const confirmationDialogStub: ConfirmationDialog = <any>{
    deleteConfirmation() {},
  };

  const scalesGridConfigMock = {
    getGridOptions() {
      return {
        sorting: {
          mode: '',
        },
        editing: {
          mode: '',
        },
        scrolling: {
          showScrollbar: '',
        },
        paging: {
          pageSize: 0,
          enabled: false,
        },
        selectedRowKeys: [],
        onContentReady: undefined,
        selection: {
          mode: 'multiple',
          showRowSelector: true,
          showCheckBoxesMode: 'always',
          selectAllMode: 'allPages',
        },
        remoteOperations: false,
        dataSource: {
          data: [{ id: 'test' }],
        },
        hoverStateEnabled: false,
        stateStoring: { storageKey: '' },
        toolbarOptions: {
          elementAttr: '',
          visible: false,
          items: [],
        },
        columns:[{ dataField:'status', sortOrder:'asc'}, { dataField:'scale'}]
      };
    },
  };

  const mockDrawingConfig = <any>{
    drawingsConvertURI: 'test-url',
  };

  const scalesServiceStub = {
    scales$: of([]),
  };

  const mockGridOptions = {
    keyExpr: 'id',
    sorting: {
      mode: 'single',
    },
    editing: {
      mode: 'cell',
    },
    scrolling: {
      showScrollbar: 'onHover',
    },
    selectedRowKeys: [],
    selection: {
      mode: 'multiple',
      showRowSelector: true,
      showCheckBoxesMode: 'always',
      selectAllMode: 'allPages',
      selectAll: false,
      contextMenuItems: [
        {
          text: 'All',
          menuType: 'All',
        },
        {
          text: 'Has Annotations',
          menuType: 'hasAnnotations',
        },
      ],
      selectionValueChanged: (e) => {},
      menuItemClick: (e) => {},
    },
    hoverStateEnabled: true,
    onSelectionChanged: (e) => {},
  };

  beforeEach(
    waitForAsync(() => {
      drawingsFacade = MockService(DrawingsFacade);
      drawingsFacade.allDrawings$ = of();
      drawingsFacade.allScales$ = of();
      drawingsFacade.activeSort$ = of();
      drawingsFacade.sortDrawings('status', 'asc');
      drawingsFacade.convertingDrawings$ = of();

      const stateServiceStub = {
        userId$: of(),
        selectedEstimate$: of(),
        accessToken$: of(),
        useTrimbleConversionService$: of(false),
        updateAnnotationsScale() {},
        updateEstimateItemsScale() {},
        clearSession() {},
      };

      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule, RouterTestingModule],
        declarations: [
          DrawingGridComponent,
          MockComponent(MEPGridComponent),
          MockComponent(FileUploadComponent),
          DxPopupTestDoubleComponent,
          DevExtremeFileUploaderStubComponent,
          DxContextMenuDoubleComponent,
          DxTemplateTestDoubleDirective,
          MockDirective(SpinnerDirective),
        ],

        providers: [
          { provide: DrawingsFacade, useFactory: () => drawingsFacade },
          { provide: DrawingGridConfig, useFactory: () => scalesGridConfigMock },
          { provide: DrawingsDataAccessConfig, useFactory: () => mockDrawingConfig },
          { provide: TranslocoService },
          { provide: StateService, useFactory: () => stateServiceStub },
          { provide: ScalesService, useFactory: () => scalesServiceStub },
          { provide: Router, useFactory: () => router },
          { provide: ConfirmationDialog, useValue: confirmationDialogStub },
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        ],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingGridComponent);
    component = fixture.componentInstance;
    component.mepGrid = <any>{
      dxGrid: {
        instance: {
          deselectAll() {},
          selectAll() {},
          option() {},
          columnOption() {},
        },
      },
    };

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should configure the grid options', () => {
      component.gridOptions = <any>mockGridOptions;

      fixture.detectChanges();
      expect(component.gridOptions).toEqual(jasmine.objectContaining(mockGridOptions));
    });

    it('gridOptions.selection.selectionValueChanged() method should call its handler', () => {
      spyOn(component, 'onHeaderCheckboxSelectionValueChanged');
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid).toBeTruthy();

      mepGrid.gridOptions.selection.selectionValueChanged({ value: false });
      expect(component.onHeaderCheckboxSelectionValueChanged).toHaveBeenCalledWith({ value: false });
    });
    it('gridOptions.selection.menuItemClick() method should call its handler', () => {
      spyOn(component, 'onMenuItemClick');
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid).toBeTruthy();

      const mockEventData = <any>{ itemData: { menuType: 'All' } };
      mepGrid.gridOptions.selection.menuItemClick(mockEventData);
      expect(component.onMenuItemClick).toHaveBeenCalledWith(mockEventData);
    });
    it('gridOptions.onSelectionChanged() method should call its handler', () => {
      spyOn(component, 'onRowSelectionChanged');
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid).toBeTruthy();

      const mockEventData = <any>{ selectedRowKeys: [], component: { totalCount() {} } };
      mepGrid.gridOptions.onSelectionChanged(mockEventData);
      expect(component.onRowSelectionChanged).toHaveBeenCalledWith(mockEventData);
    });
  });
  describe('onMenuItemClick', () => {
    it("menu type 'all' should call grid's selectAll method", () => {
      const fixture = TestBed.createComponent(DrawingGridComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      const mockEventData = <any>{ itemData: { menuType: 'all' } };

      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          selectAll: jasmine.createSpy('selectAll'),
        },
      };
      component.onMenuItemClick(mockEventData);
      fixture.detectChanges();

      expect(component.mepGrid.dxGrid.instance.selectAll).toHaveBeenCalled();
    });

    it("menu type 'has annotations' should call grid's selectRows method", fakeAsync(() => {
      const fixture = TestBed.createComponent(DrawingGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const mockEventData = <any>{ itemData: { menuType: 'hasAnnotations' } };

      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          selectRows: jasmine.createSpy('selectRows'),
          getDataSource: () =>
            <any>{
              store: () =>
                <any>{
                  load: () =>
                    new Promise<any[]>((resolve, reject) => {
                      resolve(<any>[{ id: '1', hasAnnotation: true }]);
                    }),
                },
            },
        },
      };
      component.onMenuItemClick(mockEventData);
      fixture.detectChanges();
      flush();
      expect(component.mepGrid.dxGrid.instance.selectRows).toHaveBeenCalled();
    }));
  });

  describe('onHeaderCheckboxSelectionValueChanged', () => {
    it("should call grid's selectAll when checkbox is checked", () => {
      const fixture = TestBed.createComponent(DrawingGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const mockEventData = <any>{ value: true };

      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          selectAll: jasmine.createSpy('selectAll'),
          repaint: jasmine.createSpy('repaint'),
        },
      };

      component.onHeaderCheckboxSelectionValueChanged(mockEventData);
      expect(component.mepGrid.dxGrid.instance.selectAll).toHaveBeenCalled();
    });

    it("should call grid's deselectAll when checkbox is unchecked", () => {
      const fixture = TestBed.createComponent(DrawingGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const mockEventData = <any>{ value: false };
      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          deselectAll: jasmine.createSpy('deselectAll'),
          repaint: jasmine.createSpy('repaint'),
        },
      };

      component.onHeaderCheckboxSelectionValueChanged(mockEventData);
      expect(component.mepGrid.dxGrid.instance.deselectAll).toHaveBeenCalled();
    });
  });

  describe('onRowSelectionChanged', () => {
    it('should disable toolbar actions while converting the drawings', () => {
      const mockEvent = {
        selectedRowKeys: ['1'],
        component: { totalCount: () => 1 },
        selectedRowsData: <any>[{ id: 'test', name: 'test', isConverting: true }],
      };
      component.onRowSelectionChanged(mockEvent);
      fixture.detectChanges();
      expect(component.selectAll).toBe(false);
    });

    it('should check the header checkbox if all rows are selected', () => {
      const mockEvent = { selectedRowKeys: ['1'], component: { totalCount: () => 1 }, selectedRowsData: [] };
      component.onRowSelectionChanged(mockEvent);
      fixture.detectChanges();
      expect(component.selectAll).toBe(true);
    });

    it('should uncheck the header checkbox if all rows are unselected', () => {
      const mockEvent = { selectedRowKeys: [], component: { totalCount: () => 999 }, selectedRowsData: [] };

      component.onRowSelectionChanged(mockEvent);
      fixture.detectChanges();
      expect(component.selectAll).toBe(false);
    });

    it('should set the header checkbox in a mixed mode if some rows are selected', () => {
      const mockEvent = { selectedRowKeys: [1, 2], component: { totalCount: () => 5 }, selectedRowsData: [] };
      component.onRowSelectionChanged(mockEvent);
      fixture.detectChanges();
      expect(component.selectAll).toBe(undefined);
    });
  });

  describe('drawings$', () => {
    const scaleId = 'en.drawingsFeature.newDrawingList.noScaleSelected';

    it('should provide an observable that contains a list of drawings and currently converting drawings', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>(
        of([
          { id: 'drawing-id-1', scaleId: scaleId, hasAnnotations: true, isConverting: false, isDigitalDrawing: true },
        ])
      );
      drawingsFacade.convertingDrawings$ = <any>(
        of([
          { id: 'drawing-id-2', scaleId: scaleId, hasAnnotations: false, isConverting: true, isDigitalDrawing: true },
        ])
      );

      const fixture = TestBed.createComponent(DrawingGridComponent);
      const component = fixture.componentInstance;

      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimate$ = of(<any>{ id: 'estimate-id', name: 'estimate-name' });
      component.selectedEstimateId = null;

      component.ngOnInit();
      const emissions = [];
      component.drawings$.subscribe((v) => emissions.push(v));
      fixture.detectChanges();
      expect(emissions).toEqual([
        [
          { id: 'drawing-id-1', scaleId: scaleId, hasAnnotations: true, isConverting: false, isDigitalDrawing: true },
          { id: 'drawing-id-2', scaleId: scaleId, hasAnnotations: false, isConverting: true, isDigitalDrawing: true },
        ],
      ]);
      expect(component.selectedEstimateId).toEqual('estimate-id');
    });

    it('should filter out non physical drawings', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([
        { id: 'drawing-id-1', scaleId: 'Not Set', hasAnnotations: true, isConverting: false, isDigitalDrawing: true },
        {
          id: 'drawing-id-3',
          scaleId: 'Not Set',
          hasAnnotations: false,
          isConverting: false,
          isDigitalDrawing: false,
          imagePath: 'mock-image-path',
          pngPath: 'mock-png-path',
        },
      ]);
      drawingsFacade.convertingDrawings$ = <any>(
        of([
          { id: 'drawing-id-2', scaleId: 'Not Set', hasAnnotations: false, isConverting: true, isDigitalDrawing: true },
        ])
      );

      const fixture = TestBed.createComponent(DrawingGridComponent);
      fixture.detectChanges();

      const emissions = [];
      fixture.componentInstance.drawings$.subscribe((v) => emissions.push(v));
      fixture.detectChanges();
      expect(emissions).toEqual([
        [
          { id: 'drawing-id-1', scaleId: 'Not Set', hasAnnotations: true, isConverting: false, isDigitalDrawing: true },
          { id: 'drawing-id-2', scaleId: 'Not Set', hasAnnotations: false, isConverting: true, isDigitalDrawing: true },
        ],
      ]);
    });

    it('should always provide the same drawings observable', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([]);
      drawingsFacade.convertingDrawings$ = <any>of([]);

      const fixture = TestBed.createComponent(DrawingGridComponent);
      fixture.detectChanges();

      const drawingsA = fixture.componentInstance.drawings$;
      const drawingsB = fixture.componentInstance.drawings$;

      expect(drawingsA === drawingsB).toBeTruthy();
    });
  });

  describe('onToolbarPreparing', () => {
    it('should add the search panel to the beginning of the toolbar', () => {
      const fixture = TestBed.createComponent(DrawingGridComponent);
      const component = fixture.componentInstance;

      component.gridOptions.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: [{ id: 'drawing-id-1', isConverting: false, isDigitalDrawing: true }],
        },
      });
      fixture.detectChanges();
      const seacrhPanelItem = { location: 'before', name: 'searchPanel' };
      const args = <any>{ toolbarOptions: { items: [seacrhPanelItem] } };
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      mepGrid.gridOptions.onToolbarPreparing(args);
      fixture.detectChanges();
      expect(seacrhPanelItem).toEqual({ location: 'before', name: 'searchPanel' });
    });
  });

  describe('onRowUpdating & onRowUpdated', () => {
    it('should save the drawing name edit', () => {
      const fixture = TestBed.createComponent(DrawingGridComponent);
      const component = fixture.componentInstance;
      component.newDrawingName = 'drawing name';
      fixture.detectChanges();
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      const editDrawingSpy = spyOn(drawingsFacade, 'editDrawingName');

      const rowUpdateArgs = <any>{
        newData: { name: 'drawing name', id: 1 },
        oldData: { name: 'old drawing name', id: 3 },
      };
      mepGrid.gridOptions.onRowUpdating(rowUpdateArgs);
      expect(component.newDrawingName).toEqual(rowUpdateArgs.newData.name);
      mepGrid.gridOptions.onRowUpdated(<any>{ data: rowUpdateArgs.newData });
      expect(editDrawingSpy).toHaveBeenCalled();
    });

    it('should NOT call editDrawingName on the facade', () => {
      const fixture = TestBed.createComponent(DrawingGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const facadeStub = TestBed.inject(DrawingsFacade);
      const editDrawingSpy = spyOn(facadeStub, 'editDrawingName');
      const drawing = <any>{ id: 'drawing-id', name: 'drawing name' };

      drawing.name = ' ';
      component.onRowUpdated(drawing);

      expect(editDrawingSpy).not.toHaveBeenCalled();
    });

    it('should NOT call updateAnnotations on the component', () => {
      const fixture = TestBed.createComponent(DrawingGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const componentSpy = spyOn(component, 'updateAnnotations');
      const rowUpdateArgs = {
        newData: { scaleId: '123' },
        oldData: { scaleId: '124' },
        key: { id: 1 },
      };
      component.scalesData = <any>[
        { scaleType: ScaleType.Calibrated, id: '123' },
        { scaleType: ScaleType.NoScale, id: '124' },
      ];

      component.onRowUpdating(rowUpdateArgs);

      expect(componentSpy).not.toHaveBeenCalled();
    });

    it('should call updateAnnotations on the component', () => {
      const fixture = TestBed.createComponent(DrawingGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const componentSpy = spyOn(component, 'updateAnnotations');
      const rowUpdateArgs = {
        newData: { scaleId: '123' },
        oldData: { scaleId: '124' },
        key: { id: 1 },
      };
      component.scalesData = <any>[
        { scaleType: ScaleType.Calibrated, id: '123' },
        { scaleType: ScaleType.Metric, id: '124' },
      ];

      component.onRowUpdating(rowUpdateArgs);

      expect(componentSpy).toHaveBeenCalled();
    });

    it('should call the drawing facade on status change', () => {
      const fixture = TestBed.createComponent(DrawingGridComponent);
      const component = fixture.componentInstance;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      const editDrawingSpy = spyOn(drawingsFacade, 'editDrawingStatus');
      const rowUpdateArgs = {
        newData: { status: 0, id: 1 },
        oldData: { status: 1, id: 2 },
        key: { id: 1 },
      };
      component.onRowUpdating(rowUpdateArgs);
      fixture.detectChanges();

      expect(editDrawingSpy).toHaveBeenCalled();
    });
  });

  it('should call the drawing facade on scale change', () => {
    const scalesService = TestBed.inject(ScalesService) as ScalesService;
    scalesService.scales$ = of(<Scale[]>[{ id: 'drawing name' }]);
    const fixture = TestBed.createComponent(DrawingGridComponent);
    const component = fixture.componentInstance;
    component.scalesData = <any>[{ id: 'drawing name' }];

    const rowUpdateArgs = <any>{
      newData: { scaleId: 'testId' },
      oldData: { scaleId: 'new testId', id: 2 },
      key: { scale: null },
    };

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
    const editDrawingSpy = spyOn(drawingsFacade, 'editDrawingScale');

    fixture.detectChanges();
    mepGrid.gridOptions.onRowUpdating(rowUpdateArgs);
    const scale = <any>{ id: 'test', drawingUoM: { isMetric: true } };
    component.getScaleMultiplier(scale);
    const updatePropertyName = 'scaleId';
    const drawingId = null;
    const scaleMultiplier = 1.233;
    component.updateAnnotationsForScaleChange(drawingId, scaleMultiplier);
    fixture.detectChanges();
    expect(editDrawingSpy).toHaveBeenCalled();
  });

  it('should NOT call editDrawingScale on the facade', () => {
    const stateservice = TestBed.inject(StateService);
    const updateannotationService = spyOn(stateservice, 'updateAnnotationsScale');
    const updateEstimateItemService = spyOn(stateservice, 'updateEstimateItemsScale');
    const fixture = TestBed.createComponent(DrawingGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    const scaleMultiplier = 1;
    const scalesService = TestBed.inject(ScalesService);
    const facadeStub = TestBed.inject(DrawingsFacade);
    const editDrawingSpy = spyOn(facadeStub, 'editDrawingScale');
    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    const rowUpdateArgs = <any>{
      newData: { test: 'testId', id: 1 },
      oldData: { test: 'new testId', id: 2 },
      key: { id: 1 },
    };
    const drawingId = null;
    const updatePropertyName = 'test';
    component.updateAnnotationsForScaleChange(drawingId, scaleMultiplier);
    component.updateEstimateItemsForScaleChange(drawingId, scaleMultiplier);
    const scale = null;
    component.getScaleMultiplier(scale);
    mepGrid.gridOptions.onRowUpdating(rowUpdateArgs);
    expect(updateannotationService).not.toHaveBeenCalled();
    expect(updateEstimateItemService).not.toHaveBeenCalled();
    expect(editDrawingSpy).not.toHaveBeenCalled();
  });

  it('should assign previous scale value if current scale is null', () => {
    const scalesService = TestBed.inject(ScalesService) as ScalesService;
    scalesService.scales$ = of(<Scale[]>[{ id: 'testId' }]);
    const fixture = TestBed.createComponent(DrawingGridComponent);
    const component = fixture.componentInstance;
    component.scalesData = <any>[{ name: 'test123', id: 'testId' }];

    const rowUpdateArgs = <any>{
      newData: { scaleId: 'testId' },
      oldData: { scaleId: 'new testId', id: 2 },
      key: { scale: { scaleId: 'testId' } },
    };
    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    fixture.detectChanges();

    mepGrid.gridOptions.onRowUpdating(rowUpdateArgs);
    const previousScale = { scaleId: 'testId' };
    fixture.detectChanges();
    expect(previousScale).toEqual(rowUpdateArgs.key.scale);
  });

  it('should provide a storage key for saving grid state that is unique for the user and the new drawing list grid', () => {
    const stateservice = TestBed.inject(StateService);
    stateservice.userId$ = of('user-id-1');

    const fixture = TestBed.createComponent(DrawingGridComponent);
    const component = fixture.componentInstance;
    component.gridOptions.dataSource = <any>{};

    fixture.detectChanges();

    const expectedStorageKey = 'new-drawing-grid-user-state-user-id-1';

    expect(component.gridOptions.stateStoring.storageKey).toEqual(expectedStorageKey);
  });

  it('should update columns with sortOrder and datafield according to activeSort$', () => {
    const drawingFacade = TestBed.inject(DrawingsFacade);
    drawingFacade.activeSort$ = of({ sortBy: 'status', sortOrder: 'asc' });

    const fixture = TestBed.createComponent(DrawingGridComponent);
    fixture.detectChanges();
    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

    mepGrid.gridOptions.columns = [{ dataField: 'status', sortOrder: 'desc' }, { dataField: 'scale' }]

    component.currentOrDefaultSortOrder = {
      sortBy: 'status', sortOrder: 'asc'
    }
    fixture.detectChanges();

    expect(component.gridOptions.columns).toEqual([{ dataField: 'status', sortOrder: 'asc' }, { dataField: 'scale' }])
  });

  it('should not update coulmns when activeSort$ is undefined', () => {
    const drawingFacade = TestBed.inject(DrawingsFacade);
    drawingFacade.activeSort$ = of(undefined);

    const fixture = TestBed.createComponent(DrawingGridComponent);
    fixture.detectChanges();
    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

    mepGrid.gridOptions.columns = [{ dataField: 'status', sortOrder: 'asc' }, { dataField: 'scale' }]

    fixture.detectChanges();
    expect(component.gridOptions.columns).toEqual([{ dataField: 'status', sortOrder: 'asc' }, { dataField: 'scale' }])
  });

  it('should call columnOption when active sort is not equal to name  ',  fakeAsync(() => {
    const drawingFacade = TestBed.inject(DrawingsFacade);
    drawingFacade.activeSort$ = of({ sortBy: 'status', sortOrder: 'asc' });
    const fixture = TestBed.createComponent(DrawingGridComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

    component.mepGrid.dxGrid = <any>{
      instance: <any>{
        columnOption: jasmine.createSpy('columnOption')
      },
    };
    fixture.detectChanges();
    mepGrid.dxGrid.instance.columnOption('status', 'sortIndex', 0);
    mepGrid.dxGrid.instance.columnOption('status', 'sortOrder', 'asc')
    component.currentOrDefaultSortOrder = {
      sortBy: 'status', sortOrder: 'asc'
    }
    fixture.detectChanges();
    flush();
    expect(component.mepGrid.dxGrid.instance.columnOption).toHaveBeenCalledWith('status', 'sortIndex', 0);
    expect(component.mepGrid.dxGrid.instance.columnOption).toHaveBeenCalledWith('status', 'sortOrder', 'asc')
  }))

  it('should push the old scale data into the scales list when drawings have old scales on them', () => {
    const scaleService = TestBed.inject(ScalesService);
    scaleService.scales$ = of([]);
    const drawingsFacade = TestBed.inject(DrawingsFacade);
    drawingsFacade.allScales$ = of(<any>[{ id: 'oldscale1', name: 'oldScale' }]);
    drawingsFacade.convertingDrawings$ = of([]);
    drawingsFacade.allDrawings$ = of([
      <any>{
        id: '1',
        name: 'drawingId',
        scale: null,
        scaleId: 'oldscale1',
        isDigitalDrawing: true,
        imagePath: 'mock-image-path',
        pngPath: 'mock-png-path',
      },
    ]);

    spyOn(component.mepGrid.dxGrid.instance, 'option');
    component.oldScales = [];

    component.ngOnInit();
    fixture.detectChanges();

    expect(component.oldScales).toEqual(<Scale[]>[{ id: 'oldscale1', name: 'oldScale' }]);
    expect(component.mepGrid.dxGrid.instance.option).toHaveBeenCalled();
  });

  it('should find old scale data is already existing in oldscales array', () => {
    const scaleService = TestBed.inject(ScalesService);
    scaleService.scales$ = of(<Scale[]>[{ id: 'oldscale1', name: 'oldScales' }]);
    const drawingsFacade = TestBed.inject(DrawingsFacade);
    drawingsFacade.allScales$ = of(<any>[{ id: 'oldscale1', name: 'oldScale' }]);
    drawingsFacade.convertingDrawings$ = of([]);
    drawingsFacade.allDrawings$ = of([
      <any>{ id: '1', name: 'drawingId', scale: null, scaleId: 'oldscale1', isDigitalDrawing: true },
    ]);
    spyOn(component.mepGrid.dxGrid.instance, 'option');
    component.oldScales = [<Scale>{ id: 'oldscale1', name: 'oldScale' }];
    component.ngOnInit();
    fixture.detectChanges();

    expect(component.mepGrid.dxGrid.instance.option).toHaveBeenCalled();
  });

  it('should not push the old scale data into the scales list when drawing does not have ScaleId', () => {
    const scaleService = TestBed.inject(ScalesService);
    scaleService.scales$ = of(<Scale[]>[{ id: 'oldscale1', name: 'oldScales' }]);
    const drawingsFacade = TestBed.inject(DrawingsFacade);
    drawingsFacade.allScales$ = of(<any>[]);
    drawingsFacade.convertingDrawings$ = of([]);
    drawingsFacade.allDrawings$ = of([
      <any>{ id: '1', name: 'drawingId', scale: null, scaleId: null, isDigitalDrawing: true },
      { id: '1', name: 'drawingId', scale: null, scaleId: 'Not Set', isDigitalDrawing: true },
    ]);

    spyOn(component.mepGrid.dxGrid.instance, 'option');
    component.ngOnInit();
    fixture.detectChanges();

    expect(component.mepGrid.dxGrid.instance.option).toHaveBeenCalled();
  });

  describe('onContentReady', () => {
    it('should call sortDrawings when currentOrDefaultSortOrder is not same as column sort order ', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const fixture = TestBed.createComponent(DrawingGridComponent);
      const component = fixture.componentInstance;
      spyOn(drawingsFacade, 'sortDrawings')
      component.currentOrDefaultSortOrder = {
        sortBy: 'scale',
        sortOrder: 'desc'
      };
      fixture.detectChanges();
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const mockEvent = <any>{
        component: {
          state: jasmine.createSpy('state').and.returnValue({ columns: [{ name: 'status', sortOrder: 'asc', sortIndex:0 }] })
        }
      };
      mepGrid.gridOptions.onContentReady(mockEvent);
      expect(drawingsFacade.sortDrawings).toHaveBeenCalled();
    });
    it('should not  call sortDrawings when sortIndex is 1 ', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const fixture = TestBed.createComponent(DrawingGridComponent);
      const component = fixture.componentInstance;
      spyOn(drawingsFacade, 'sortDrawings')
      component.currentOrDefaultSortOrder = {
        sortBy: 'scale',
        sortOrder: 'desc'
      };
      fixture.detectChanges();
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const mockEvent = <any>{
        component: {
          state: jasmine.createSpy('state').and.returnValue({ columns: [{ name: 'status', sortOrder: 'asc', sortIndex:1 }] })
        }
      };
      mepGrid.gridOptions.onContentReady(mockEvent);
      expect(drawingsFacade.sortDrawings).not.toHaveBeenCalled();
    });

    it('should not call sortDrawings  when currentOrDefaultSortOrder is same as column sort order ', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      spyOn(drawingsFacade, 'sortDrawings')
      drawingsFacade.activeSort$ = of({ sortBy: 'status', sortOrder: 'asc' });
      const fixture = TestBed.createComponent(DrawingGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.currentOrDefaultSortOrder = {
        sortBy: 'status',
        sortOrder: 'asc'
      };

      fixture.detectChanges();
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const mockEvent = <any>{
        component: {
          state: jasmine.createSpy('state').and.returnValue({ columns: [{ name: 'status', sortOrder: 'asc', sortIndex:1 }, { name: 'thumnail' }] })

        }
      };

      mepGrid.gridOptions.onContentReady(mockEvent);
      expect(drawingsFacade.sortDrawings).not.toHaveBeenCalled();
    });
  });

  describe('onEditorPreparing', () => {
    it('should disable search for status dataField when row editing ', () => {
      const fixture = TestBed.createComponent(DrawingGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = <any>{
        parentType: 'dataRow',
        dataField: 'status',
        editorOptions: { searchEnabled: true },
        row: { data: {} },
      };

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      expect(editingEvent.editorOptions.searchEnabled).toBe(false);
    });

    it('should disable search for scaleId dataField when row editing ', () => {
      const fixture = TestBed.createComponent(DrawingGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = <any>{
        parentType: 'dataRow',
        dataField: 'scaleId',
        editorOptions: { searchEnabled: true },
        row: { data: {} },
      };

      mepGrid.gridOptions.onEditorPreparing(editingEvent);
      expect(editingEvent.editorOptions.searchEnabled).toBe(false);
    });

    it('should disable scale selection when a drawing is isometric scale and has annotation', () => {
      const fixture = TestBed.createComponent(DrawingGridComponent);
      //component.scalesData = <any>[{ scaleType: ScaleType.Calibrated, id: "test123" }];

      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = <any>{
        parentType: 'dataRow',
        dataField: 'scaleId',
        editorOptions: { searchEnabled: true, disabled: false },
        row: { data: { hasAnnotations: true, scale: { scaleType: ScaleType.NoScale, id: 'test123' } } },
      };

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      expect(editingEvent.editorOptions.disabled).toBe(true);
    });

    it('should not disable scale selection when a drawing contain image and png paths', () => {
      const fixture = TestBed.createComponent(DrawingGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = <any>{
        parentType: 'dataRow',
        dataField: 'scaleId',
        editorOptions: { searchEnabled: true, disabled: false },
        row: {
          data: {
            hasAnnotations: false,
            scale: { scaleType: ScaleType.NoScale, id: 'test123' },
            imagePath: 'mock-image-path',
            pngPath: 'mock-png-path',
          },
        },
      };

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      expect(editingEvent.editorOptions.disabled).toBe(false);
    });

    it('should assign calibrated scale for scaleId dataField when row editing ', () => {
      const fixture = TestBed.createComponent(DrawingGridComponent);
      const component = fixture.componentInstance;

      component.scalesData = <any>[{ scaleType: ScaleType.Calibrated, id: 'test123' }];
      fixture.detectChanges();
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = <any>{
        parentType: 'dataRow',
        dataField: 'scaleId',
        editorOptions: { dataSource: { scaleType: ScaleType.Calibrated, id: 'test123' } },
        row: { data: <any>{ id: 'test123', scale: { scaleType: ScaleType.Calibrated } } },
      };

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      const scalesData = [...component.scalesData, editingEvent.row.data?.scale];
      editingEvent.editorOptions.dataSource = [...component.scalesData, editingEvent.row.data?.scale];
      expect(editingEvent.editorOptions.dataSource).toEqual(scalesData);
    });

    it('should assign  scale for scaleId dataField when it does not exist in scalesData ', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allScales$ = of(<any>[{ id: 'test123' }]);
      drawingsFacade.convertingDrawings$ = of([]);
      drawingsFacade.allDrawings$ = of([
        <any>{ id: '1', name: 'drawingId', scale: { id: 'test123' }, scaleId: null, isDigitalDrawing: true },
        { id: '1', name: 'drawingId', scale: null, scaleId: 'Not Set', isDigitalDrawing: true },
      ]);

      const fixture = TestBed.createComponent(DrawingGridComponent);
      const component = fixture.componentInstance;

      component.scalesData = <any>[{ scaleType: ScaleType.Calibrated, id: 'test123' }];
      fixture.detectChanges();
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = <any>{
        parentType: 'dataRow',
        dataField: 'scaleId',
        editorOptions: { dataSource: { scaleId: 'test123', id: 'test123' } },
        row: { data: <any>{ id: 'test123', scale: { id: 'test123' } } },
      };

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      const scalesData = [...component.scalesData, editingEvent.row.data?.scale];
      editingEvent.editorOptions.dataSource = [...component.scalesData, editingEvent.row.data?.scale];
      expect(editingEvent.editorOptions.dataSource).toEqual(scalesData);
    });

    it('should not assign  scale for scaleId dataField  when row editing ', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allScales$ = of(<any>[{ id: 'test123' }]);
      drawingsFacade.convertingDrawings$ = of([]);
      drawingsFacade.allDrawings$ = of([<any>[]]);

      const fixture = TestBed.createComponent(DrawingGridComponent);
      const component = fixture.componentInstance;

      component.scalesData = <any>[{ scaleType: ScaleType.Calibrated, id: 'test123' }];
      fixture.detectChanges();
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = <any>{
        parentType: 'dataRow',
        dataField: 'scaleId',
        editorOptions: { dataSource: null },
        row: { data: <any>{ id: 'test123' } },
      };

      mepGrid.gridOptions.onEditorPreparing(editingEvent);
    });

    it('should call getScalesData ', () => {
      const fixture = TestBed.createComponent(DrawingGridComponent);
      component.scalesData = <any>[
        { scaleType: ScaleType.NoScale, id: 'test1234' },
        { id: 'test123', scaleType: 4 },
      ];
      fixture.detectChanges();
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = <any>{
        parentType: 'dataRow',
        dataField: 'scaleId',
        editorOptions: { searchEnabled: true },
        row: { data: <any>{ hasAnnotations: true, scale: { scaleType: ScaleType.Calibrated, id: 'test1234' } } },
      };

      mepGrid.gridOptions.onEditorPreparing(editingEvent);
      component.getScalesData(editingEvent.row.data);

      expect(component.scalesData.length).toEqual(2);
    });

    it('should check searchEnabled when dataField is other than status ', () => {
      const fixture = TestBed.createComponent(DrawingGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = <any>{
        parentType: 'dataRow',
        dataField: 'name',
        editorOptions: { searchEnabled: true },
        row: { data: <any>{ id: 'test123', name: 'test', isConverting: true } },
      };

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      expect(editingEvent.editorOptions.searchEnabled).toBe(true);
    });
  });

  describe('onCellClick', () => {
    it('should call onCellClick event when click on thumbnailPath dataField ', () => {
      const fixture = TestBed.createComponent(DrawingGridComponent);
      fixture.detectChanges();

      const event = <any>{
        rowType: 'data',
        key: { id: 'test123' },
        column: { dataField: 'thumbnailPath' },
        row: { data: {} },
      };
      component.onCellClick(event);

      expect(event.column.dataField).toBe('thumbnailPath');
    });

    it('should call onCellClick event when dataField is other than thumbnailPath', () => {
      const event = <any>{
        rowType: 'data',
        key: { id: 'test123' },
        column: { dataField: 'name' },
        row: { data: {} },
      };

      component.onCellClick(event);

      expect(event.column.dataField).toBe('name');
    });

    it('should not redirect when click on thumbnailPath dataField while converting the drawing', () => {
      const event = <any>{
        rowType: 'data',
        key: { id: 'test123' },
        column: { dataField: 'thumbnailPath' },
        row: { data: <any>{ id: 'test123', name: 'test', isConverting: true } },
      };

      component.onCellClick(event);

      expect(event.column.dataField).toBe('thumbnailPath');
    });
  });

  describe('deleteDrawings', () => {
    it("should display an info dialog informing the user when the drawings can't be deleted", () => {
      fixture = TestBed.createComponent(DrawingGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.drawings = <any>[
        { id: 'drawing-id-1', isConverting: false, isDigitalDrawing: true, hasAnnotations: true },
      ];
      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            getSelectedRowKeys: () => ['drawing-id-1'],
            deselectAll: jasmine.createSpy('deselectAll'),
          },
        },
      };
      component.mepGrid.dxGrid.selectedRowKeys = ['drawing-id-1'];
      fixture.detectChanges();
      const alertSpy = (component.dialogFns.custom = jasmine.createSpy('custom').and.callFake(() => {
        return {
          show: () => {
            return Promise.resolve(true);
          },
        };
      }));
      component.deleteDrawings();
      expect(alertSpy).toHaveBeenCalled();
    });

    it('should dismiss custom dialog when click on ok button', () => {
      fixture = TestBed.createComponent(DrawingGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.drawings = <any>[
        { id: 'drawing-id-1', isConverting: false, isDigitalDrawing: true, hasAnnotations: true },
      ];
      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            getSelectedRowKeys: () => ['drawing-id-1'],
            deselectAll: jasmine.createSpy('deselectAll'),
          },
        },
      };
      component.mepGrid.dxGrid.selectedRowKeys = ['drawing-id-1'];
      fixture.detectChanges();
      const alertSpy = (component.dialogFns.custom = jasmine.createSpy('custom').and.callFake(() => {
        return {
          show: () => {
            return Promise.resolve(true);
          },
        };
      }));
      component.deleteDrawings();
      const okButtonResult = alertSpy.calls.first().args[0].buttons[0].onClick({});
      expect(okButtonResult).toBeTruthy();
    });

    it('should call drawingsFacade.deleteDrawings if dialogResult is true', () => {
      fixture = TestBed.createComponent(DrawingGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.drawings = <any>[
        { id: 'drawing-id-1', isConverting: false, isDigitalDrawing: true, hasAnnotations: false },
      ];
      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            getSelectedRowKeys: () => ['drawing-id-1'],
            deselectAll: jasmine.createSpy('deselectAll'),
          },
        },
      };
      component.mepGrid.dxGrid.selectedRowKeys = ['drawing-id-1'];
      fixture.detectChanges();
      const confirmationDialogStub = TestBed.inject(ConfirmationDialog);
      const DrawingFacadeStub = TestBed.inject(DrawingsFacade);
      spyOn(confirmationDialogStub, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });
      component.deleteDrawings();
      expect(confirmationDialogStub.deleteConfirmation).toHaveBeenCalled();
    });

    it('should NOT call drawingsFacade.deleteDrawings if dialogResult is false', () => {
      fixture = TestBed.createComponent(DrawingGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.drawings = <any>[
        { id: 'drawing-id-1', isConverting: false, isDigitalDrawing: true, hasAnnotations: false },
      ];
      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            getSelectedRowKeys: () => ['drawing-id-1'],
            deselectAll: jasmine.createSpy('deselectAll'),
          },
        },
      };
      component.mepGrid.dxGrid.selectedRowKeys = ['drawing-id-1'];
      fixture.detectChanges();
      const confirmationDialogStub = TestBed.inject(ConfirmationDialog);
      const DrawingFacadeStub = TestBed.inject(DrawingsFacade);
      const deleteDrawingSpy = spyOn(DrawingFacadeStub, 'deleteDrawings');
      spyOn(confirmationDialogStub, 'deleteConfirmation').and.returnValue({ afterClosed$: of(false) });
      component.deleteDrawings();
      expect(deleteDrawingSpy).not.toHaveBeenCalled();
    });
  });

  describe('setScaleOnSelectedDrawings', () => {
    it('does nothing when the parameters are invalid', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      spyOn(drawingsFacade, 'editMultipleDrawingsScale');
      component.drawings = <any>[{ id: 'drawing-id-1' }];
      component.setScaleOnSelectedDrawings({ itemData: { scale: null } }, []);
      expect(drawingsFacade.editMultipleDrawingsScale).not.toHaveBeenCalled();
    });

    it('toggles the dialog when selected drawings contain annotations', () => {
      spyOn(component, 'toggleDialog');
      component.drawings = <any>[
        {
          id: 'drawing-id-1',
          isConverting: false,
          isDigitalDrawing: true,
          hasAnnotations: true,
          imagePath: 'mock-image-path',
          pngPath: 'mock-png-path',
        },
      ];
      component.setScaleOnSelectedDrawings({ itemData: { scale: {} } }, ['drawing-id-1']);
      fixture.detectChanges();
      expect(component.toggleDialog).toHaveBeenCalledWith(true);
    });

    it('calls editMultipleDrawingsScale on the drawingsFacade', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      spyOn(drawingsFacade, 'editMultipleDrawingsScale');
      component.drawings = <any>[
        {
          id: 'drawing-id-1',
          isConverting: false,
          isDigitalDrawing: true,
          hasAnnotations: false,
          imagePath: 'mock-image-path',
          pngPath: 'mock-png-path',
        },
      ];
      component.setScaleOnSelectedDrawings({ itemData: { scale: <any>{ id: 'scale-id' } } }, ['drawing-id-1']);
      fixture.detectChanges();
      expect(drawingsFacade.editMultipleDrawingsScale).toHaveBeenCalled();
    });
  });

  describe('toggleDialog', () => {
    [true, false].forEach((value) =>
      it(`toggleDialog should set isDialogVisible to ${value}`, () => {
        component.isDialogVisible = undefined;
        component.toggleDialog(value);
        fixture.detectChanges();
        expect(component.isDialogVisible).toBe(value);
      })
    );
  });

  describe('uploadChunk', () => {
    it('should upload given file as a drawing of the selected estimate', async () => {
      component.selectedEstimateId = 'estimate-id';
      spyOn(drawingsFacade, 'uploadDrawings');
      const file = { name: 'file-name.pdf' } as File;

      // calling with a different "this" because that's how dx-file-uploader calls it
      await component.uploadChunk.call({}, file);

      expect(drawingsFacade.uploadDrawings).toHaveBeenCalledWith([file], 'estimate-id');
    });
  });

  describe('onChunkUploaded', () => {
    it('should reset the dx file uploader component if all files are loaded', () => {
      const e = {
        component: {
          reset: jasmine.createSpy('reset'),
          _files: [{ _isLoaded: true }],
        },
      };

      component.onChunkUploaded(e);

      expect(e.component.reset).toHaveBeenCalled();
    });

    it('should NOT reset the dx file uploader component if any files are NOT loaded', () => {
      const e = {
        component: {
          reset: jasmine.createSpy('reset'),
          _files: [{ _isLoaded: false }],
        },
      };

      component.onChunkUploaded(e);

      expect(e.component.reset).not.toHaveBeenCalled();
    });
  });

  describe('uploadDrawings', () => {
    it('uploadHeaders$ should return accessToken with Bearer', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const accessToken = 'testAccessToken';
      stateService.accessToken$ = of(accessToken);

      const fixture = TestBed.createComponent(DrawingGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const result = [];
      component.uploadHeaders$.subscribe((uploadHeader) => result.push(uploadHeader.Authorization));

      expect(result[0]).toBe(`Bearer ${accessToken}`);
    });

    it('uploadUrl should return drawingsConvertURI', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const drawingsConvertURI = 'www.convert.com';
      stateService.drawingsConvertURI = drawingsConvertURI;

      const fixture = TestBed.createComponent(DrawingGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.uploadUrl).toBe(`${drawingsConvertURI}/convert`);
    });

    it('onUploaded should have the uploaded file and call convertDrawing to convert the file', () => {
      const estimate = <any>{ id: 'estimate-1', name: 'estimate-name' };
      const userId = 'user-1';
      const file = { name: 'filename.pdf' };
      const request = { response: { convertId: 'convert Id' } };
      const uploadedEventArgs = {
        component: { _files: [], reset: jasmine.createSpy('reset') },
        file: file,
        request: request,
      };

      const stateService: StateService = TestBed.inject(StateService);
      stateService.selectedEstimate$ = of(estimate);
      stateService.userId$ = of(userId);

      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.convertDrawing = jasmine.createSpy('convertDrawing');

      const fixture = TestBed.createComponent(DrawingGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onUploaded(<any>uploadedEventArgs);
      expect(drawingsFacade.convertDrawing).toHaveBeenCalled();
    });

    it('should reset the upload event component after all files uploaded', () => {
      const uploadCompletedFile1 = {
        value: { id: 'uploadCompleteFile-1' },
        $file: [{ parentNode: { hidden: false } }],
        _isLoaded: true,
      };

      const uploadCompletedFile2 = {
        value: { id: 'uploadCompleteFile-2' },
        $file: [{ parentNode: { hidden: false } }],
        _isLoaded: true,
      };

      const uploadedEventArgs = {
        file: { id: 'uploadCompleteFile-1' },
        component: {
          _files: [uploadCompletedFile1, uploadCompletedFile2],
          reset: jasmine.createSpy('reset'),
        },
      };

      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.convertDrawing = jasmine.createSpy('convertDrawing');

      const fixture = TestBed.createComponent(DrawingGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onUploaded(<any>uploadedEventArgs);

      expect(uploadedEventArgs.component.reset).toHaveBeenCalled();
    });

    it('should not reset the upload event component files when uploading in progress', () => {
      const uploadCompletedFile = {
        value: { id: 'uploadCompleteFile-1' },
        $file: [{ parentNode: { hidden: false } }],
        _isLoaded: true,
      };

      const uploadInprogressFile = {
        value: { id: 'uploadCompleteFile-2' },
        $file: [{ parentNode: { hidden: false } }],
      };

      const uploadedEventArgs = {
        file: { id: 'uploadCompleteFile-1' },
        component: {
          _files: [uploadCompletedFile, uploadInprogressFile],
          reset: jasmine.createSpy('reset'),
        },
      };

      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.convertDrawing = jasmine.createSpy('convertDrawing');

      const fixture = TestBed.createComponent(DrawingGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onUploaded(<any>uploadedEventArgs);

      expect(uploadedEventArgs.component.reset).not.toHaveBeenCalled();
    });

    it('should call clearSession on onUploadError when http status is 401', () => {
      const stateService = TestBed.inject(StateService);
      const clearSessionSpy = spyOn(stateService, 'clearSession').and.callThrough();
      component.onUploadError(<any>{ httpStatus: 401 });
      fixture.detectChanges();
      expect(clearSessionSpy).toHaveBeenCalled();
    });

    it('should NOT call clearSession on onUploadError when http status is NOT 401', () => {
      const stateService = TestBed.inject(StateService);
      const clearSessionSpy = spyOn(stateService, 'clearSession').and.callThrough();
      component.onUploadError(<any>{ httpStatus: 200 });
      fixture.detectChanges();
      expect(clearSessionSpy).not.toHaveBeenCalled();
    });
  });

  describe('Toolbar', () => {
    it('should be configured as visible to show the configured buttons', () => {
      const fixture = TestBed.createComponent(DrawingGridComponent);
      fixture.detectChanges();

      expect(fixture.componentInstance.gridOptions.toolbarOptions.visible).toBeTruthy();
    });

    describe('Upload button', () => {
      it('should always show the button', () => {
        const fixture = TestBed.createComponent(DrawingGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const uploadButton = component.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'new-drawing-list-upload-button'
        );

        expect(uploadButton).toBeDefined();
      });
    });

    describe('Delete button', () => {
      it('should disable the button when no drawings are selected', () => {
        const fixture = TestBed.createComponent(DrawingGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const deletebutton = component.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'new-drawing-list-delete-button'
        );

        let expected: boolean;
        deletebutton.disableItem$.subscribe((disabled) => (expected = disabled));
        component.disableDeleteDrawing$.next(true);

        expect(expected).toEqual(true);
      });

      it('should enable the button when drawings are selected', () => {
        const fixture = TestBed.createComponent(DrawingGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const deletebutton = component.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'new-drawing-list-delete-button'
        );

        let expected: boolean;
        deletebutton.disableItem$.subscribe((disabled) => (expected = disabled));
        component.disableDeleteDrawing$.next(true);

        expect(expected).toEqual(true);
      });
    });

    describe('Scale button', () => {
      it('should disable the button when no drawings are selected', () => {
        const fixture = TestBed.createComponent(DrawingGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const setScalebutton = component.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'setScaleOnDrawingsMenuButton'
        );

        let expected: boolean;
        setScalebutton.disableItem$.subscribe((disabled) => (expected = disabled));
        component.noDigitalDrawingsSelected$.next(true);

        expect(expected).toEqual(true);
      });

      it('should enable the button when drawings are selected', () => {
        const fixture = TestBed.createComponent(DrawingGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        const setScalebutton = component.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'setScaleOnDrawingsMenuButton'
        );

        let expected: boolean;
        setScalebutton.disableItem$.subscribe((disabled) => (expected = disabled));
        component.noDigitalDrawingsSelected$.next(true);

        expect(expected).toEqual(true);
      });
    });
  });

  describe('download', () => {
    it('should call drawings facade download method with selected drawing ids', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      spyOn(drawingFacade, 'downloadDrawings');

      component.drawings = <any>[
        { id: 'drawing-1', isConverting: false, isDigitalDrawing: true, hasAnnotations: true },
      ];
      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            getSelectedRowKeys: () => ['drawing-1'],
          },
        },
      };
      component.mepGrid.dxGrid.selectedRowKeys = ['drawing-1'];
      fixture.detectChanges();

      component.download();
      fixture.detectChanges();
      expect(drawingFacade.downloadDrawings).toHaveBeenCalledWith(['drawing-1'], undefined);
    });
  });
});
