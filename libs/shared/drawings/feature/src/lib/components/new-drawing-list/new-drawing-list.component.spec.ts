import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs/internal/observable/of';
import { NewDrawingListComponent } from './new-drawing-list.component';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { NewDrawingListGridConfig } from './configuration/new-drawing-list-grid.config';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockComponent } from 'ng-mocks';
import { By } from '@angular/platform-browser';
import { StateService } from '../../application-services/state.service';
import { ScalesService } from '../../services/scales.service';

describe('NewDrawingListComponent', () => {
  let component: NewDrawingListComponent;
  let fixture: ComponentFixture<NewDrawingListComponent>;
  const drawingsFacadeStub = {
    allDrawings$: of(),
    convertingDrawings$: of(),
    editDrawingName: () => { },
    editDrawingScale: () => { },
    editDrawingStatus: () => { }
  };

  const router: Router = <any>{
    navigate() { }
  };

  const scalesGridConfigMock = {
    getGridOptions() {
      return {
        sorting: {
          mode: ""
        },
        editing: {
          mode: ""
        },
        scrolling: {
          showScrollbar: ""
        },
        paging: {
          pageSize: 0,
          enabled: false
        },
        selection: {
          mode: "",
          showRowSelector: false,
          showCheckBoxesMode: "",
        },
        remoteOperations: false,
        dataSource: {
          data: [{ id: "test" }]
        },
        hoverStateEnabled: false,
        stateStoring: { storageKey: '' }
      }
    }
  }

  const stateServiceStub = {
    userId$: of(),
    drawingsWithAnnotations$: of(),
    getDrawingsWithAnnotations(estimateId: string) {},
    updateAnnotationsScale() { },
    updateEstimateItemsScale() { }
  };

  const scalesServiceStub = {
    scales$: of([]),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, RouterTestingModule],
      declarations: [NewDrawingListComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub },
        { provide: NewDrawingListGridConfig, useFactory: () => scalesGridConfigMock },
        { provide: TranslocoService },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: ScalesService, useFactory: () => scalesServiceStub },
        { provide: Router, useFactory: () => router }
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NewDrawingListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should configure the grid options', () => {
      fixture.detectChanges();

      expect(component.gridOptions).toEqual(jasmine.objectContaining({
        sorting: {
          mode: "single"
        },
        editing: {
          mode: "cell"
        },
        scrolling: {
          showScrollbar: "onHover",
        },
        paging: {
          pageSize: 100,
          enabled: true
        },
        selection: {
          mode: "multiple",
          showRowSelector: true,
          showCheckBoxesMode: "always",
        },
        hoverStateEnabled: true,
      }));

    });
  });

  describe('drawings$', () => {
    it('should provide an observable that contains a list of drawings and currently converting drawings', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([{ id: 'drawing-id-1', isConverting: false, isDigitalDrawing: true }]);
      drawingsFacade.convertingDrawings$ = <any>(
        of([{ id: 'drawing-id-2', isConverting: true, isDigitalDrawing: true }])
      );

      const fixture = TestBed.createComponent(NewDrawingListComponent);
      const component = fixture.componentInstance;
      component.ngOnInit();
      const emissions = [];
      component.drawings$.subscribe(v => emissions.push(v));

      expect(emissions).toEqual([
        [
          { id: 'drawing-id-1', isConverting: false, isDigitalDrawing: true },
          { id: 'drawing-id-2', isConverting: true, isDigitalDrawing: true }
        ]
      ]);
    });

    it('should filter out non physical drawings', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>(
        of([
          { id: 'drawing-id-1', scale : "123", isConverting: false, isDigitalDrawing: true },
          { id: 'drawing-id-3', scale : "123", isConverting: false, isDigitalDrawing: false }
        ])
      );
      drawingsFacade.convertingDrawings$ = <any>(
        of([{ id: 'drawing-id-2', scale : "123", isConverting: true, isDigitalDrawing: true }])
      );

      const fixture = TestBed.createComponent(NewDrawingListComponent);
      fixture.detectChanges();

      const emissions = [];
      fixture.componentInstance.drawings$.subscribe(v => emissions.push(v));
   
      expect(emissions).toEqual([
        [
          { id: 'drawing-id-1', scale : "123", isConverting: false, isDigitalDrawing: true },
          { id: 'drawing-id-2', scale : "123", isConverting: true, isDigitalDrawing: true }
        ]
      ]);
    });

    it('should always provide the same drawings observable', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([]);
      drawingsFacade.convertingDrawings$ = <any>of([]);

      const fixture = TestBed.createComponent(NewDrawingListComponent);
      fixture.detectChanges();

      const drawingsA = fixture.componentInstance.drawings$;
      const drawingsB = fixture.componentInstance.drawings$;

      expect(drawingsA === drawingsB).toBeTruthy();
    });
    
  });

  describe('onToolbarPreparing', () => {
    it('should add the search panel to the beginning of the toolbar', () => {
      const fixture = TestBed.createComponent(NewDrawingListComponent);
      const component = fixture.componentInstance;

      component.gridOptions.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: [{ id: 'drawing-id-1', isConverting: false, isDigitalDrawing: true }]
        }
      });
      fixture.detectChanges();
      const args = { toolbarOptions: { items: [{ location: 'before', name: 'searchPanel' }] } };
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;

      mepGrid.gridOptions.onToolbarPreparing(args);
      fixture.detectChanges();
      expect(args.toolbarOptions.items[1]).toEqual({ location: 'before', name: 'searchPanel' });
    });
  });

  describe('onRowUpdating & onRowUpdated', () => {
    it('should save the drawing name edit', () => {
      const fixture = TestBed.createComponent(NewDrawingListComponent);
      const component = fixture.componentInstance;
      component.newDrawingName = "drawing name"
      fixture.detectChanges();
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      const editDrawingSpy = spyOn(drawingsFacade, 'editDrawingName');

      const rowUpdateArgs = {
        newData: { name: "drawing name", id: 1 },
        oldData: { name: "old drawing name", id: 3 },
      };
      mepGrid.gridOptions.onRowUpdating(rowUpdateArgs);
      expect(component.newDrawingName).toEqual(rowUpdateArgs.newData.name);
      mepGrid.gridOptions.onRowUpdated({ data: rowUpdateArgs.newData });
      expect(editDrawingSpy).toHaveBeenCalled();
    });



    it('should NOT call editDrawingName on the facade', () => {
      const fixture = TestBed.createComponent(NewDrawingListComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const facadeStub = TestBed.inject(DrawingsFacade)
      const editDrawingSpy = spyOn(facadeStub, 'editDrawingName');
      const drawing = <any>{ id: 'drawing-id', name: 'drawing name' };

      drawing.name = ' ';
      component.onRowUpdated(drawing);

      expect(editDrawingSpy).not.toHaveBeenCalled();
    });

    it('should call the drawing facade on status change', () => {
      const fixture = TestBed.createComponent(NewDrawingListComponent);
      const component = fixture.componentInstance;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      const editDrawingSpy = spyOn(drawingsFacade, 'editDrawingStatus');
      const rowUpdateArgs = {
        newData: { status: 0, id: 1 },
        oldData: { status: 1, id: 2 },
        key: { id: 1 }
      };
      component.onRowUpdating(rowUpdateArgs);
      fixture.detectChanges();

      expect(editDrawingSpy).toHaveBeenCalled();
    });
  });

  it('should call the drawing facade on scale change', () => {
    const scalesService = TestBed.inject(ScalesService);
    scalesService.scales$ = of([{ id: "drawing name", scaleId: "test123" }]);
    const fixture = TestBed.createComponent(NewDrawingListComponent);
    const component = fixture.componentInstance;
    component.scalesData = <any>[{ scaleId: "test123", id: "drawing name" }]

    const rowUpdateArgs = <any>{
      newData: { scaleId: "testId" },
      oldData: { scaleId: "new testId", id: 2 },
      key: { scale: null }
    };

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
    const editDrawingSpy = spyOn(drawingsFacade, 'editDrawingScale');

    fixture.detectChanges();
    mepGrid.gridOptions.onRowUpdating(rowUpdateArgs);
    const scale = <any>{ id: "test", drawingUoM: { isMetric: true } }
    component.getScaleMultiplier(scale)
    const updatePropertyName = "scaleId";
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
    const fixture = TestBed.createComponent(NewDrawingListComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    const scaleMultiplier = 1;
    const scalesService = TestBed.inject(ScalesService);
    const facadeStub = TestBed.inject(DrawingsFacade)
    const editDrawingSpy = spyOn(facadeStub, 'editDrawingScale');
    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    const rowUpdateArgs = <any>{
      newData: { test: "testId", id: 1 },
      oldData: { test: "new testId", id: 2 },
      key: { id: 1 }
    };
    const drawingId = null;
    const updatePropertyName = "test";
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
    const scalesService = TestBed.inject(ScalesService);
    scalesService.scales$ = of([{ id: "testId", scaleId: "test123" }]);
    const fixture = TestBed.createComponent(NewDrawingListComponent);
    const component = fixture.componentInstance;
    component.scalesData = <any>[{ scaleId: "test123", id: "testId" }]

    const rowUpdateArgs = <any>{
      newData: { scaleId: "testId" },
      oldData: { scaleId: "new testId", id: 2 },
      key: { scale: { scaleId: "testId" } }
    };
    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    fixture.detectChanges();

    mepGrid.gridOptions.onRowUpdating(rowUpdateArgs);
    const previousScale = { scaleId: "testId" }
    fixture.detectChanges();
    expect(previousScale).toEqual(rowUpdateArgs.key.scale)
  });

  it('should provide a storage key for saving grid state that is unique for the user and the new drawing list grid', () => {
    const stateservice = TestBed.inject(StateService);
    stateservice.userId$ = of('user-id-1');

    const fixture = TestBed.createComponent(NewDrawingListComponent);
    const component = fixture.componentInstance;
    component.gridOptions.dataSource = <any>{};

    fixture.detectChanges();

    const expectedStorageKey = 'new-drawing-grid-user-state-user-id-1';

    expect(component.gridOptions.stateStoring.storageKey).toEqual(expectedStorageKey);
  });

  describe('onEditorPreparing', () => {
    it('should disable search for status dataField when row editing ', () => {
      const fixture = TestBed.createComponent(NewDrawingListComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = <any>{
        parentType: 'dataRow',
        dataField: 'status',
        editorOptions: { searchEnabled: true }
      };

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      expect(editingEvent.editorOptions.searchEnabled).toBe(false);
    });
    
    it('should disable search for scaleId dataField when row editing ', () => {
      const fixture = TestBed.createComponent(NewDrawingListComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = <any>{
        parentType: 'dataRow',
        dataField: 'scaleId',
        editorOptions: { searchEnabled: true }
      };

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      expect(editingEvent.editorOptions.searchEnabled).toBe(false);
    });

    it('should check searchEnabled when dataField is other than status ', () => {
      const fixture = TestBed.createComponent(NewDrawingListComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const editingEvent = <any>{
        parentType: 'dataRow',
        dataField: 'name',
        editorOptions: { searchEnabled: true }
      };

      mepGrid.gridOptions.onEditorPreparing(editingEvent);

      expect(editingEvent.editorOptions.searchEnabled).toBe(true);
    });
  });

  describe('getDrawingsWithAnnotations & drawingsWithAnnotations', () => {
    it('should provide drawing Ids which has annotations and assign value to hasAnnotations', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([{ id: 'drawing-id-1', isConverting: false, isDigitalDrawing: true }]);
      drawingsFacade.convertingDrawings$ = <any>(
        of([{ id: 'drawing-id-2', isConverting: true, isDigitalDrawing: true }])
      );

      const fixture = TestBed.createComponent(NewDrawingListComponent);
      const component = fixture.componentInstance;

      const stateService = TestBed.inject(StateService);
      const stateServiceSpy = spyOn(stateService, "getDrawingsWithAnnotations");
      stateService.drawingsWithAnnotations$ = of(['drawing-id-1']);

      component.ngOnInit();
      expect(stateServiceSpy).toHaveBeenCalled();
      expect(component.gridOptions.dataSource[0].hasAnnotations).toBe(true);
      expect(component.gridOptions.dataSource[1].hasAnnotations).toBe(false);
    });
  });

  describe('onCellClick', () => {
    it('should call onCellClick event when click on thumbnailPath dataField ', () => {
      const fixture = TestBed.createComponent(NewDrawingListComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      const event = <any>{
        rowType: 'data',
        key: { id: 'test123' },
        column: { dataField: 'thumbnailPath' }
      };
      mepGrid.gridOptions.onCellClick;
      component.onCellClick(event);

      expect(event.column.dataField).toBe('thumbnailPath');
    });

    it('should call onCellClick event when dataField is other than thumbnailPath', () => {
      const event = <any>{
        rowType: 'data',
        key: { id: 'test123' },
        column: { dataField: 'name' }
      };

      component.onCellClick(event);

      expect(event.column.dataField).toBe('name');
    });
  });

});

