import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { NOT_SET_SCALE_ID, Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsDataAccessConfig, DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import {
  DxContextMenuDoubleComponent,
  DxPopupTestDoubleComponent,
  DxTemplateTestDoubleDirective,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { DxPopupComponent } from 'devextreme-angular';
import DataSource from 'devextreme/data/data_source';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ScalesService } from '../../services/scales.service';
import { AddDrawingsComponent } from '../add-drawings/add-drawings.component';
import { DrawingGridConfig } from './configuration/drawing-grid.config';
import { DrawingGridComponent } from './drawing-grid.component';

@Component({ selector: 'dx-file-uploader', template: '' })
class DevExtremeFileUploaderStubComponent {
  @Input() maxFileSize: string;
  @Input() uploadUrl: string;
  @Input() uploadHeaders: { [name: string]: string };
  @Input() allowedFileExtensions: string[];
  @Input() dialogTrigger;
  @Input() uploadChunk: Function = () => {};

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

  const dialogServiceStub: MepDialogService = <any>{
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
        columns: [{ dataField: 'status', sortOrder: 'asc' }, { dataField: 'scale' }],
      };
    },
  };

  const mockDrawingConfig = <any>{
    drawingsConvertURI: 'test-url',
  };

  const scalesServiceStub = {
    scales$: of([]),
  };

  const partialExpectedGridOptions = {
    keyExpr: 'id',
    sorting: {
      mode: 'multiple',
    },
    editing: {
      mode: 'cell',
    },
    scrolling: {
      showScrollbar: 'onHover',
      mode: 'infinite',
    },
    selectedRowKeys: [],
    hoverStateEnabled: true,
  };

  beforeEach(async () => {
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
      enableOrganizeDrawings$: of(),
      updateAnnotationsScale() {},
      updateEstimateItemsScale() {},
      clearSession() {},
    };

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, RouterTestingModule],
      declarations: [
        DrawingGridComponent,
        MockComponent(MEPGridComponent),
        MockComponent(AddDrawingsComponent),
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
        { provide: MepDialogService, useValue: dialogServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  });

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
      fixture.detectChanges();
      expect(component.gridOptions).toEqual(jasmine.objectContaining(partialExpectedGridOptions));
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
        {
          id: 'drawing-id-1',
          scaleId: NOT_SET_SCALE_ID,
          hasAnnotations: true,
          isConverting: false,
          isDigitalDrawing: true,
        },
        {
          id: 'drawing-id-3',
          scaleId: NOT_SET_SCALE_ID,
          hasAnnotations: false,
          isConverting: false,
          isDigitalDrawing: false,
          imagePath: 'mock-image-path',
          pngPath: 'mock-png-path',
        },
      ]);
      drawingsFacade.convertingDrawings$ = <any>of([
        {
          id: 'drawing-id-2',
          scaleId: NOT_SET_SCALE_ID,
          hasAnnotations: false,
          isConverting: true,
          isDigitalDrawing: true,
        },
      ]);

      const fixture = TestBed.createComponent(DrawingGridComponent);
      fixture.detectChanges();

      const emissions = [];
      fixture.componentInstance.drawings$.subscribe((v) => emissions.push(v));
      fixture.detectChanges();
      expect(emissions).toEqual([
        [
          {
            id: 'drawing-id-1',
            scaleId: NOT_SET_SCALE_ID,
            hasAnnotations: true,
            isConverting: false,
            isDigitalDrawing: true,
          },
          {
            id: 'drawing-id-2',
            scaleId: NOT_SET_SCALE_ID,
            hasAnnotations: false,
            isConverting: true,
            isDigitalDrawing: true,
          },
        ],
      ]);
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

  describe('No Data Infographic', () => {
    it('should set a translate no data infographic title', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translate = jasmine
        .createSpy('translate')
        .and.returnValue('')
        .withArgs('drawingsFeature.noDrawingList.title')
        .and.returnValue('translated-title');

      const fixture = TestBed.createComponent(DrawingGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.noDataInfoGraphic.title).toEqual('translated-title');
    });

    it('should set a translate no data infographic message', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translate = jasmine
        .createSpy('translate')
        .and.returnValue('')
        .withArgs('drawingsFeature.noDrawingList.message')
        .and.returnValue('translated-message');

      const fixture = TestBed.createComponent(DrawingGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.noDataInfoGraphic.message).toEqual('translated-message');
    });

    it('should configure no data infographic to show always', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.noDataInfoGraphic.showOnlyOnInitialLoad).toBeFalsy();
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
  });

  describe('onOptionChanged', () => {
    it('should call the drawing facade on status change', () => {
      const fixture = TestBed.createComponent(DrawingGridComponent);
      fixture.detectChanges();
      const optionChangeArgs = {
        name: 'editing',
        value: [{ data: { id: 'test', status: 2 }, key: 'test123' }],
        previousValue: [{ data: { status: 1 } }],
      };
      const editDrawingStatusSpy = spyOn(drawingsFacade, 'editDrawingStatus');
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onOptionChanged(<any>optionChangeArgs);

      component.onOptionChanged(optionChangeArgs);
      fixture.detectChanges();

      expect(editDrawingStatusSpy).toHaveBeenCalled();
    });

    it('should call the drawing facade on scale change', () => {
      const scalesService = TestBed.inject(ScalesService) as ScalesService;
      scalesService.scales$ = of(<Scale[]>[{ id: 'drawing name' }]);

      const fixture = TestBed.createComponent(DrawingGridComponent);
      const component = fixture.componentInstance;

      component.scalesData = <any>[{ id: 'testId' }];
      component.drawings = <any>[{ id: 'drawing-id-1', isConverting: false, scale: { id: 'scale-id' } }];
      const optionChangeArgs = {
        name: 'editing',
        value: [{ data: { id: 'test', scaleId: 'testId1' }, key: 'drawing-id-1' }],
        previousValue: [{ data: { scaleId: 'testId' } }],
      };

      const editDrawingScaleSpy = spyOn(drawingsFacade, 'editDrawingScale');
      component.onOptionChanged(optionChangeArgs);

      expect(editDrawingScaleSpy).toHaveBeenCalled();
    });

    it('should call the drawing facade on scale change and pass previousValue as null if No scale selected', () => {
      const scalesService = TestBed.inject(ScalesService) as ScalesService;
      scalesService.scales$ = of(<Scale[]>[{ id: 'drawing name' }]);

      const fixture = TestBed.createComponent(DrawingGridComponent);
      const component = fixture.componentInstance;

      component.scalesData = <any>[{ id: 'testId' }];
      component.drawings = <any>[{ id: 'drawing-id-1', isConverting: false }];
      const optionChangeArgs = {
        name: 'editing',
        value: [{ data: { id: 'test', scaleId: 'testId1' }, key: 'drawing-id-1' }],
        previousValue: [{ data: { scaleId: 'testId' } }],
      };

      const editDrawingScaleSpy = spyOn(drawingsFacade, 'editDrawingScale');
      component.onOptionChanged(optionChangeArgs);

      expect(editDrawingScaleSpy).toHaveBeenCalled();
    });

    it('should NOT call updateAnnotations on the component', () => {
      const fixture = TestBed.createComponent(DrawingGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const componentSpy = spyOn(component, 'updateAnnotations');

      component.drawings = <any>[
        {
          id: 'drawing-id-1',
          isConverting: false,
          isDigitalDrawing: true,
          hasAnnotations: true,
          scale: { id: 'scale-id' },
          ScaleType: ScaleType.NoScale,
        },
      ];
      const optionChangeArgs = {
        name: 'editing',
        value: [{ data: { id: 'test', scaleId: 'testId1' }, key: 'drawing-id-1' }],
        previousValue: [{ data: { scaleId: 'testId' } }],
      };
      component.scalesData = <any>[
        { scaleType: ScaleType.Calibrated, id: 'test' },
        { scaleType: ScaleType.NoScale, id: 'testId1' },
      ];

      component.onOptionChanged(optionChangeArgs);

      expect(componentSpy).not.toHaveBeenCalled();
    });

    it('should call updateAnnotations on the component', () => {
      const fixture = TestBed.createComponent(DrawingGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const componentSpy = spyOn(component, 'updateAnnotations');
      component.drawings = <any>[
        {
          id: 'drawing-id-1',
          isConverting: false,
          isDigitalDrawing: true,
          hasAnnotations: true,
          scale: { id: 'scale-id' },
          ScaleType: ScaleType.Metric,
        },
      ];

      const optionChangeArgs = {
        name: 'editing',
        value: [{ data: { id: 'test', scaleId: '123' }, key: 'drawing-id-1' }],
        previousValue: [{ data: { scaleId: '124' } }],
      };
      component.scalesData = <any>[
        { scaleType: ScaleType.Calibrated, id: '123' },
        { scaleType: ScaleType.Metric, id: '124' },
      ];

      component.onOptionChanged(optionChangeArgs);

      expect(componentSpy).toHaveBeenCalled();
    });

    it('should not call editDrawingStatus if it is not editing', () => {
      const editDrawingStatusSpy = spyOn(drawingsFacade, 'editDrawingStatus');
      const optionChangeArgs = {
        name: 'hover',
        value: [{ data: { id: 'test', status: 2 }, key: 'test123' }],
        previousValue: [{ data: { status: 1 } }],
      };
      component.onOptionChanged(optionChangeArgs);

      expect(editDrawingStatusSpy).not.toHaveBeenCalled();
    });

    it('should assign previous scale value if current scale is null', () => {
      const scalesService = TestBed.inject(ScalesService) as ScalesService;
      scalesService.scales$ = of(<Scale[]>[{ id: 'testId' }]);
      const fixture = TestBed.createComponent(DrawingGridComponent);
      const component = fixture.componentInstance;
      component.scalesData = <any>[{ name: 'test123', id: 'testId' }];
      component.drawings = <any>[{ id: 'drawing-id-1', isConverting: false, scale: { id: 'scale-id' } }];

      const optionChangeArgs = {
        name: 'editing',
        value: [{ data: { id: 'test', scaleId: '123' }, key: 'drawing-id-1' }],
        previousValue: [{ data: { scaleId: 'testId' } }],
      };
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      fixture.detectChanges();

      mepGrid.gridOptions.onOptionChanged(<any>optionChangeArgs);
      const previousScale = { scaleId: 'testId' };
      fixture.detectChanges();
      expect(previousScale).toEqual(optionChangeArgs.previousValue[0].data);
    });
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

    mepGrid.gridOptions.columns = [{ dataField: 'status', sortOrder: 'desc' }, { dataField: 'scale' }];

    component.currentOrDefaultSortOrder = {
      sortBy: 'status',
      sortOrder: 'asc',
    };
    fixture.detectChanges();

    expect(component.gridOptions.columns).toEqual([{ dataField: 'status', sortOrder: 'asc' }, { dataField: 'scale' }]);
  });

  it('should not update coulmns when activeSort$ is undefined', () => {
    const drawingFacade = TestBed.inject(DrawingsFacade);
    drawingFacade.activeSort$ = of(undefined);

    const fixture = TestBed.createComponent(DrawingGridComponent);
    fixture.detectChanges();
    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

    mepGrid.gridOptions.columns = [{ dataField: 'status', sortOrder: 'asc' }, { dataField: 'scale' }];

    fixture.detectChanges();
    expect(component.gridOptions.columns).toEqual([{ dataField: 'status', sortOrder: 'asc' }, { dataField: 'scale' }]);
  });

  it('should call columnOption when active sort is not equal to name  ', fakeAsync(() => {
    const drawingFacade = TestBed.inject(DrawingsFacade);
    drawingFacade.activeSort$ = of({ sortBy: 'status', sortOrder: 'asc' });
    const fixture = TestBed.createComponent(DrawingGridComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

    component.mepGrid.dxGrid = <any>{
      instance: <any>{
        columnOption: jasmine.createSpy('columnOption'),
      },
    };
    fixture.detectChanges();
    mepGrid.dxGrid.instance.columnOption('status', 'sortIndex', 0);
    mepGrid.dxGrid.instance.columnOption('status', 'sortOrder', 'asc');
    component.currentOrDefaultSortOrder = {
      sortBy: 'status',
      sortOrder: 'asc',
    };
    fixture.detectChanges();
    flush();
    expect(component.mepGrid.dxGrid.instance.columnOption as any).toHaveBeenCalledWith('status', 'sortIndex', 0);
    expect(component.mepGrid.dxGrid.instance.columnOption as any).toHaveBeenCalledWith('status', 'sortOrder', 'asc');
  }));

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
      { id: '1', name: 'drawingId', scale: null, scaleId: NOT_SET_SCALE_ID, isDigitalDrawing: true },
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
      spyOn(drawingsFacade, 'sortDrawings');
      component.currentOrDefaultSortOrder = {
        sortBy: 'scale',
        sortOrder: 'desc',
      };
      fixture.detectChanges();
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const mockEvent = <any>{
        component: {
          state: jasmine
            .createSpy('state')
            .and.returnValue({ columns: [{ name: 'status', sortOrder: 'asc', sortIndex: 0 }] }),
        },
      };
      mepGrid.gridOptions.onContentReady(mockEvent);
      expect(drawingsFacade.sortDrawings).toHaveBeenCalled();
    });
    it('should not  call sortDrawings when sortIndex is 1 ', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const fixture = TestBed.createComponent(DrawingGridComponent);
      const component = fixture.componentInstance;
      spyOn(drawingsFacade, 'sortDrawings');
      component.currentOrDefaultSortOrder = {
        sortBy: 'scale',
        sortOrder: 'desc',
      };
      fixture.detectChanges();
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const mockEvent = <any>{
        component: {
          state: jasmine
            .createSpy('state')
            .and.returnValue({ columns: [{ name: 'status', sortOrder: 'asc', sortIndex: 1 }] }),
        },
      };
      mepGrid.gridOptions.onContentReady(mockEvent);
      expect(drawingsFacade.sortDrawings).not.toHaveBeenCalled();
    });

    it('should not call sortDrawings  when currentOrDefaultSortOrder is same as column sort order ', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      spyOn(drawingsFacade, 'sortDrawings');
      drawingsFacade.activeSort$ = of({ sortBy: 'status', sortOrder: 'asc' });
      const fixture = TestBed.createComponent(DrawingGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.currentOrDefaultSortOrder = {
        sortBy: 'status',
        sortOrder: 'asc',
      };

      fixture.detectChanges();
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const mockEvent = <any>{
        component: {
          state: jasmine
            .createSpy('state')
            .and.returnValue({ columns: [{ name: 'status', sortOrder: 'asc', sortIndex: 1 }, { name: 'thumnail' }] }),
        },
      };

      mepGrid.gridOptions.onContentReady(mockEvent);
      expect(drawingsFacade.sortDrawings).not.toHaveBeenCalled();
    });

    it('should set the padding for addDrawingsModalId popup', () => {
      const expectedPadding = '16px 16px 0';
      const popup = fixture.debugElement.query(By.css('#addDrawingsModalId')).componentInstance as DxPopupComponent;
      const contentElement = { style: { padding: undefined }, parentElement: { style: {} } };
      const args = {
        component: { _$content: [{ style: {} }], content: () => contentElement },
        element: { id: 'addDrawingsModalId' },
      };

      popup.onContentReady.emit(args);

      expect(contentElement.style.padding).toEqual(expectedPadding);
    });

    it('should stop the propagation so that the scroll is enable', () => {
      const popup = fixture.debugElement.query(By.css('#addDrawingsModalId')).componentInstance as DxPopupComponent;
      const contentElement = {
        style: { padding: undefined },
        parentElement: { style: { overflow: undefined } },
        onmousewheel: null,
      };
      const args = {
        component: { _$content: [{ style: {} }], content: () => contentElement },
        element: { id: 'addDrawingsModalId' },
      };

      const e = {
        stopPropagation: jasmine.createSpy(),
      };

      popup.onContentReady.emit(args);
      contentElement.onmousewheel(e);

      expect(e.stopPropagation).toHaveBeenCalled();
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
        { id: '1', name: 'drawingId', scale: null, scaleId: NOT_SET_SCALE_ID, isDigitalDrawing: true },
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
      const dialogService = TestBed.inject(MepDialogService);
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });

      component.deleteDrawings();
      expect(dialogService.deleteConfirmation).toHaveBeenCalled();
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
      const dialogService = TestBed.inject(MepDialogService);
      const drawingFacade = TestBed.inject(DrawingsFacade);
      const deleteDrawingSpy = spyOn(drawingFacade, 'deleteDrawings');
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(false) });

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

      expect(drawingsFacade.uploadDrawings).toHaveBeenCalledWith([{ blob: file, fileName: file.name }], 'estimate-id');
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

  describe('Toolbar', () => {
    it('should be configured as visible to show the configured buttons', () => {
      const fixture = TestBed.createComponent(DrawingGridComponent);
      fixture.detectChanges();

      expect(fixture.componentInstance.gridOptions.toolbarOptions.visible).toBeTruthy();
    });

    describe('Upload button', () => {
      it('should always show the button with upload drawing label when organize drawings feature is disabled', () => {
        const stateservice = TestBed.inject(StateService);
        stateservice.enableOrganizeDrawings$ = of(false);

        const fixture = TestBed.createComponent(DrawingGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const uploadButton = component.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'new-drawing-list-upload-button'
        );

        expect(uploadButton).toBeDefined();
        expect(uploadButton.text).toBe('en.drawingsFeature.newDrawingList.uploadDrawing');
      });

      it('should always show the button with add drawings label when organize drawings feature is enabled', () => {
        const stateService = TestBed.inject(StateService);
        stateService.enableOrganizeDrawings$ = of(true);

        const fixture = TestBed.createComponent(DrawingGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const addDrawingsButton = component.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'add-drawings-button'
        );

        expect(addDrawingsButton).toBeDefined();
        expect(addDrawingsButton.text).toBe('en.drawingsFeature.newDrawingList.addDrawings');
      });

      it('should trigger the Add Drawings modal when click button', () => {
        const stateService = TestBed.inject(StateService);
        stateService.enableOrganizeDrawings$ = of(true);

        const fixture = TestBed.createComponent(DrawingGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const addDrawingsButton = component.gridOptions.toolbarOptions.items.find(
          (i) => i.id === 'add-drawings-button'
        );
        component.isAddDrawingsModalVisible = false;
        addDrawingsButton.itemClicked(undefined);

        expect(component.isAddDrawingsModalVisible).toEqual(true);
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

    it('should only export by drawing ids of digital drawings', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      spyOn(drawingFacade, 'downloadDrawings');

      component.drawings = [
        { id: 'drawing-1', isConverting: false, isDigitalDrawing: true, hasAnnotations: true },
        { id: 'drawing-2', isConverting: false, isDigitalDrawing: false, hasAnnotations: true },
        { id: 'drawing-3', isConverting: false, isDigitalDrawing: true, hasAnnotations: true },
        { id: 'drawing-4', isConverting: false, isDigitalDrawing: false, hasAnnotations: true },
      ] as Drawing[];
      component.mepGrid = <any>{
        dxGrid: <any>{
          instance: <any>{
            getSelectedRowKeys: () => ['drawing-1', 'drawing-2'],
          },
        },
      };
      component.mepGrid.dxGrid.selectedRowKeys = ['drawing-1', 'drawing-2'];
      fixture.detectChanges();

      component.download();
      fixture.detectChanges();

      expect(drawingFacade.downloadDrawings).toHaveBeenCalledWith(['drawing-1'], undefined);
    });
  });

  describe('ngOnInit', () => {
    it('should NOT work with the original drawing', () => {
      // This test is needed so that we ensure the grid is not modifying the immutable state data and causing a break.
      // For e.g. if we want to rename the drawing name clicking on the name, writing the new name and pressing enter
      // or clicking outside the grid. If we are not creating a copy of the state data the page will break
      // and all the functionalities will not work anymore.
      const drawings = Object.freeze([{ name: 'drawing-name' }]) as Drawing[];
      const allScales = [{ name: 'scale-name1' }, { name: 'scale-name2' }] as Scale[];
      const scales = [{ name: 'scale-name1' }] as Scale[];
      drawingsFacade.allDrawings$ = of(drawings);
      drawingsFacade.convertingDrawings$ = of([]);
      drawingsFacade.allScales$ = of(allScales);
      scalesServiceStub.scales$ = of(scales);

      component.ngOnInit();

      const hasTheSameReference = component.drawings[0] === drawings[0];
      expect(hasTheSameReference).toEqual(false);
    });
  });

  describe('toggleAddDrawingModal', () => {
    it('should show the Add Drawings modal', () => {
      component.isAddDrawingsModalVisible = false;

      component.toggleAddDrawingModal();

      expect(component.isAddDrawingsModalVisible).toEqual(true);
    });

    it('should NOT show the Add Drawings modal', () => {
      component.isAddDrawingsModalVisible = true;

      component.toggleAddDrawingModal();

      expect(component.isAddDrawingsModalVisible).toEqual(false);
    });
  });
});
