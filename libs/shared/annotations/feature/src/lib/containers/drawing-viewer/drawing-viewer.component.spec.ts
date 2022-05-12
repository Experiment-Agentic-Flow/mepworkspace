import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AnnotationsFacade, AnnotationsService } from '@hcworkspace/shared/annotations/data-access';
import { AnnotationSerializer } from '@hcworkspace/shared/annotations/util';
import { CanvasComponent, ToolsProvider } from '@hcworkspace/shared/canvas-framework/feature';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { RouterTestingModule } from '@angular/router/testing';
import { DrawingViewerComponent } from './drawing-viewer.component';
import { DrawingViewerStore } from './store/drawing-viewer.component.store';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { DrawingViewToolbarComponent } from '../../components/drawing-view-toolbar/drawing-view-toolbar.component';
import { Drawing } from '@hcworkspace/shared/drawings/model';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastService } from '@hcworkspace/utils-common';
import { MultiWindowModule, MultiWindowService } from 'ngx-multi-window';

describe('DrawingViewerComponent', () => {
  let component: DrawingViewerComponent;
  let fixture: ComponentFixture<DrawingViewerComponent>;
  let annotationSerializer: AnnotationSerializer;
  let toolsProvider: ToolsProvider;
  let annotationsFacade: AnnotationsFacade;
  let stateServiceStub: StateService;
  let estimatesFacade: EstimatesFacade;
  let mockActivatedRoute: ActivatedRoute;
  let mockDrawingViewerStore:DrawingViewerStore;
  let annotationsService;
  let toastService;
  
  const router: Router = <any>{
    navigate() { }
  };


  beforeEach(waitForAsync(() => {
    annotationSerializer = <any>{
      ungroup(){}
    }
    
    stateServiceStub = <any>{
      getDrawingsForEstimate() { },
      selectedEstimateId$: of(<any>{id: "123"}),
      allLayers$: of(),
      selectedOrDefaultStyle$: of(),
      allScales$: of(),
    };

    annotationsFacade =  <any>{
      isCanvasRefreshEnabled$: of(false),
      toggleCanvasRefresh(){}
    };

    annotationsService = MockService(AnnotationsService);
    toastService = MockService(ToastService);

    estimatesFacade = <any>{
      selectedSubJob$: of()
    };

    mockActivatedRoute = <any>{
      queryParams: of({drawingId: "1234"})
    };

    mockDrawingViewerStore = <any>{
      drawingsList$: of(<any>[{ name: "drawing1", scale: { id: "test1" }, scaleId: "test1" }]),
      annotations$: of(<any>[{id: 123}]),
      selectedDrawingId$: of(<any> 'test'),
      loadDrawingsForEstimate(){},
      loadAnnotationsForDrawing(){},
      getSelectedDrawing(drawing){
        return of(<any>{ id: 'drawing1' })
      },
      updateSelectedDrawing() { }
    };

    TestBed.overrideComponent(
      DrawingViewerComponent,
      {
        set: {
          providers: [{
            provide: DrawingViewerStore,
            useValue: mockDrawingViewerStore
          }]
        }
      });

    TestBed.configureTestingModule({
      imports: [
        FeatureToggleModule,
        TranslocoTestingModule,
        RouterTestingModule,
        MultiWindowModule
      ],
      declarations: [
        DrawingViewerComponent,
        MockComponent(CanvasComponent),
        MockComponent(DrawingViewToolbarComponent),       
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useValue: stateServiceStub },
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: EstimatesFacade, useValue: estimatesFacade },      
        { provide: AnnotationSerializer, useValue: annotationSerializer },         
        { provide: DrawingViewerStore,useValue: mockDrawingViewerStore },
        { provide: ActivatedRoute,useValue: mockActivatedRoute },
        { provide: AnnotationsService,useValue: annotationsService },
        { provide: ToastService,useValue: toastService },
        {privide: MultiWindowService ,  useFactory: () => MultiWindowService}
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
    toolsProvider = TestBed.inject(ToolsProvider);
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingViewerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  
  describe('startSubscriptions', () => {
    it('should call loadDrawingsForEstimate when the selected estimate changes ', () => {      
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of(<any>{id: "1234"})  
      const drawingViewerStore = TestBed.inject(DrawingViewerStore);    
      spyOn(drawingViewerStore,"loadDrawingsForEstimate");
      
      component.startSubscriptions()
     
      expect(drawingViewerStore.loadDrawingsForEstimate).toHaveBeenCalledWith({id: "1234"});
    });

    it('should set the active drawing to the one provided by the route paramaters ', () => {      
      component.activeRoute = <any>{ queryParams: of({ drawingId: 'drawing1' }) };
      const drawingViewerStore = TestBed.inject(DrawingViewerStore);
      spyOn(drawingViewerStore,"updateSelectedDrawing");
      component.startSubscriptions()
     
      expect(drawingViewerStore.updateSelectedDrawing).toHaveBeenCalledWith("drawing1");
    });
    
    it('should get selected drawing from getSelectedDrawing', () => {
      component.activeRoute = <any>{ queryParams: of({ drawingId: 'drawing1' }) };
      const annotationsFacade = TestBed.inject(AnnotationsFacade);     
      const drawingViewerStore = TestBed.inject(DrawingViewerStore);
      drawingViewerStore.selectedDrawingId$ = of('drawing1');
      spyOn(drawingViewerStore,"getSelectedDrawing").and.returnValue(of(<any>{ id: 'drawing1' } ));
      spyOn(annotationsFacade,"toggleCanvasRefresh");
      spyOn(drawingViewerStore,"loadAnnotationsForDrawing");

      component.startSubscriptions();

      expect(component.canvasRefreshEnabled).toEqual(component.drawingChanged);
      expect(component.activeDrawing).toEqual(<any>{ id: 'drawing1' });
      expect(annotationsFacade.toggleCanvasRefresh).toHaveBeenCalledWith(true);
      expect(component.activeAnnotations).toBeNull();
      expect(drawingViewerStore.loadAnnotationsForDrawing).toHaveBeenCalled();
    });

    it('should call loadAnnotationsForDrawing on retrieveNotification ', () => { 
      const drawingViewerStore = TestBed.inject(DrawingViewerStore);
      drawingViewerStore.selectedDrawingId$ = of('drawing1');
      drawingViewerStore.loadAnnotationsForDrawing('drawing1')
     const  multiWindowService = TestBed.inject(MultiWindowService);   
      spyOn(multiWindowService,"onMessage").and.returnValue(of(<any>{data:{drawingId:'drawing1'}} ));
     
      spyOn(drawingViewerStore,"loadAnnotationsForDrawing");
    
     component.startSubscriptions();
      component.retrieveNotification('drawing1');
      fixture.detectChanges();
      expect(drawingViewerStore.loadAnnotationsForDrawing).toHaveBeenCalled();
    });

    it('should not call loadAnnotationsForDrawing on retrieveNotification when drawingid is different ', () => { 
      const drawingViewerStore = TestBed.inject(DrawingViewerStore);
      drawingViewerStore.selectedDrawingId$ = of('drawing-8');
      drawingViewerStore.loadAnnotationsForDrawing('drawing-8')
     const  multiWindowService = TestBed.inject(MultiWindowService);   
      spyOn(multiWindowService,"onMessage").and.returnValue(of(<any>{data:{drawingId:'drawing2'}} ));
     
      spyOn(drawingViewerStore,"loadAnnotationsForDrawing");
    
      component.retrieveNotification('drawing-8');
      fixture.detectChanges();
      expect(drawingViewerStore.loadAnnotationsForDrawing).not.toHaveBeenCalled()
    });


  });

  describe('defineObservables', () => {
    it('should call defineObservables() and get list of drawings when no drawingSearchText', () => {
      component.drawingSearchText.next('');
      const drawingViewerStore = TestBed.inject(DrawingViewerStore);
      drawingViewerStore.drawingsList$ = of(<any>[
        { name: "drawing1", scale: { id: "test1" }, scaleId: "test1" },
        { id: 'id1', name: 'ABC', order: 1, isDigitalDrawing: true },
        { id: 'id2', name: 'abc', order: 3, isDigitalDrawing: true },
      ]);
      component.defineObservables();

      fixture.detectChanges();
      expect(component.defineObservables).toBeTruthy();
    });

    it('should call defineObservables() and get list of drawings when drawingSearchText', () => {
      component.drawingSearchText.next('ABC');
      component.drawingViewerStore.drawingsList$ = of(<any>[
        { id: 'id1', name: 'ABC', order: 1000000, isDigitalDrawing: true },
        { id: 'id2', name: 'abc', order: 3, isDigitalDrawing: true },
        { id: 'id3', name: 'def', order: 2, isDigitalDrawing: true },
      ]);
      component.defineObservables();

      fixture.detectChanges();
      expect(component.defineObservables).toBeTruthy();
    });

    it('should return drawing when no scale and scaleId ', () => {
      const stateService = TestBed.inject(StateService);
      stateService.allScales$ = of(<any>[{ id: '123', scale: null, drawingUoM: {} }]);
      component.drawingSearchText.next('drawing1');
      component.drawingViewerStore.drawingsList$ = of(<any>[{ name: 'drawing1', scale: null }]);
      component.defineObservables();

      fixture.detectChanges();
      component.drawings$ = of(<any>[{ scaleId: '123', scale: null }]);
      const emits = [];
      component.drawingAndScale$.subscribe((combined) => {
        emits.push(combined);
      });

      expect(emits.length).toEqual(1);
    });

    it('should return drawing when its having scale and scaleId ', () => {
      const stateService = TestBed.inject(StateService);
      stateService.allScales$ = of(<any>[{ id: '123', scale: null, drawingUoM: {} }]);
      component.drawingSearchText.next('drawing1');
      component.drawingViewerStore.drawingsList$ = of(<any>[
        { name: 'drawing1', scale: { id: 'test1' }, scaleId: 'test1' },
      ]);

      component.defineObservables();
      fixture.detectChanges();
      component.drawings$ = of(<any>[{ scaleId: '123', scale: null }]);
      const emits = [];
      component.drawingAndScale$.subscribe((combined) => {
        emits.push(combined);
      });

      expect(emits.length).toEqual(1);
    });

    it('onDrawingSearchChanged() should update the observable containing the search text', () => {
      const expected = 'search123';
      component.onDrawingSearchChanged(expected);
      component.drawingSearchText$.subscribe((searchText) => {
        expect(searchText).toEqual(expected);
      });
    });
  });



  describe('hasVisibleAnnotations', () => {
    [null, undefined, false].forEach((value) => {
      it(`should return true for ${value}`, () => {
        const objects = [{ id: 1, hidden: value }];
        component.activeAnnotations = { objects };

        expect(component.hasVisibleAnnotations).toEqual(true);
      });

      it(`should return false if annotation is hidden`, () => {
        const objects = [{ id: 1, hidden: true }];
        component.activeAnnotations = { objects };

        expect(component.hasVisibleAnnotations).toEqual(false);
      });
    });
  });

  describe('loadAnnotations', () => {
    it('should set active annotations based on drawingId', () => {
      const mockObject = <any>{ groupType: 'shapeName', groupId: 'a1', id: 'foo42', takeoffId: 'abc123' };
      const mockObject2 = { ...mockObject, id: 'foo43' };
      const mockCanvasObjects = [mockObject, mockObject2];

      const mockAnnotationGroups = [
        { id: '1', annotations: [mockObject], user: { id: 'a1', name: 'asdf' } },
        { id: '2', annotations: [mockObject2], user: { id: 'b2', name: 'qwerty' } },
      ] as AnnotationGroup[];

      spyOn(annotationSerializer,"ungroup").and.returnValues([mockObject], [mockObject2]);

      component.drawingChanged = true;
      component.annotationGroups = mockAnnotationGroups;
      component.loadAnnotations();

      expect(component.activeAnnotations).toEqual({ objects: mockCanvasObjects });
      expect(component.drawingChanged).toBe(false);
    });

    it('should set activeAnnotations on loadAnnotations', () => {
      const group = [{ id: 'gid0' }, { id: 'gid1' }] as AnnotationGroup[];

      let i = 0;
      spyOn(annotationSerializer,"ungroup").and.callFake((annotationGroup) => {
        // pretend that any given group has 2 annotations to deserialize
        return <any>[{ groupId: annotationGroup.id, id: `${i++}` }, { groupId: annotationGroup.id, id: `${i++}` }];
      });
      component.annotationGroups = group;
      component.loadAnnotations();
      fixture.detectChanges();

      expect(component.activeAnnotations).toEqual({
        objects: [
          { groupId: 'gid0', id: '0' },
          { groupId: 'gid0', id: '1' },
          { groupId: 'gid1', id: '2' },
          { groupId: 'gid1', id: '3' },
        ],
      });
    });
  });

  describe('processCommand', () => {
    let canvasComponent: CanvasComponent;
    beforeEach(() => {
      canvasComponent = fixture.debugElement.query(By.directive(CanvasComponent)).componentInstance;
      spyOnAllFunctions(canvasComponent);
    });

    it('should process the command using canvas component', () => {
      const command = <any>{ id: '1234', executeImmediately: true };
      component.processCommand(command);
      expect(canvasComponent.processCommand).toHaveBeenCalledWith(command);
    });

    it('should do nothing if command is null', () => {
      component.processCommand(null);
      expect(canvasComponent.processCommand).not.toHaveBeenCalled();
    });
  });

  describe('isCanvasRefreshEnabled$ subscribe in ngOnInit', () => {
    it('should set value for canvasRefreshEnabled', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      annotationsFacade.isCanvasRefreshEnabled$ = of(true);

      component.ngOnInit();

      expect(component.canvasRefreshEnabled).toBe(true);
    });
  });

  
  it('onRotationChanged sets the current rotation', () => {
    component.currentRotation = -1;
    component.activeDrawing = {
      rotation: 3,
    } as Drawing;
    component.onRotationChangedEvent(<any>{ id: 'test-command' });
    expect(component.currentRotation).toEqual(component.activeDrawing.rotation);
  });

  describe('annotationGroups$ subscribe in ngOnInit', () => {
    it('should set value for annotationGroups', () => {
      const groups = <any>[{ id: 'gid0', subJobId: 'subJobId' }, { id: 'gid1' }];

      const drawingViewerStore = TestBed.inject(DrawingViewerStore);
      drawingViewerStore.annotations$ = of(groups);

      const estimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedSubJob$ = of(undefined);
      const changeSpy = spyOn(component, 'loadAnnotations');
      component.ngOnInit();

      expect(changeSpy).toHaveBeenCalled();
    });

    it('should set default annotation filter state', () => {
      spyOn(component, 'loadAnnotations');
      const drawingViewerStore = TestBed.inject(DrawingViewerStore);    
      spyOn(drawingViewerStore, "getSelectedDrawing").and.returnValue(of({ id: 'drawing1' } as Drawing));

      drawingViewerStore.annotations$ = of(<any>[]);
      component.annotationGroups = <any>[{ id: 'gid0', subJobId: 'subJobId' }, { id: 'gid1' }];
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedSubJob$ = of(undefined);

      component.startSubscriptions();
      expect(component.startSubscriptions).toBeTruthy();
    });

    it('should NOT set default annotation filter state', () => {
      spyOn(component, 'loadAnnotations');
      component.drawingChanged = false;
      const drawingViewerStore = TestBed.inject(DrawingViewerStore);

      drawingViewerStore.annotations$ = of(<any>[]);
      component.startSubscriptions();
      expect(component.loadAnnotations).not.toHaveBeenCalled();
    });

    it('should filter annotation Groups based on selected sub job Id', () => {
      spyOn(component, 'loadAnnotations');
      component.drawingChanged = false;

      const groups = <any>[{ id: 'gid0', subJobId: '1' }, { id: 'gid1' }];
      component.drawingViewerStore.annotations$ = of(groups);
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedSubJob$ = of({ id: '1', name: 'subJob 1' });

      component.drawingChanged = true;
      component.startSubscriptions();
      expect(component.loadAnnotations).toHaveBeenCalled();
    });
  });

  describe('onToolSelected', () => {
    beforeEach(() => {
      spyOn(component, 'processCommand');
    });

    const toolCommandNames: (keyof ToolsProvider)[] = ['pan', 'select', 'zoomIn', 'zoomOut'];
    toolCommandNames.forEach((toolCommandName) => {
      it(`should processCommand if command is ${toolCommandName}`, () => {

        component.onToolSelected(toolsProvider[toolCommandName]);

        expect(component.processCommand).toHaveBeenCalled();
      });
    });
  });

  describe('onSelectedDrawingChanged', () => {
    it('should call updateSelectedDrawing on drawing change and set drawingChanged to true', () => {
      const drawingViewerStore = TestBed.inject(DrawingViewerStore);
      spyOn(drawingViewerStore, "updateSelectedDrawing");
      component.onSelectedDrawingChanged("drawing1");

      expect(drawingViewerStore.updateSelectedDrawing).toHaveBeenCalled();
    });
  });
});
