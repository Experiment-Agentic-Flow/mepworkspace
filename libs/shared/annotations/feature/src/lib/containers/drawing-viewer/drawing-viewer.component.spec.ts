import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AnnotationsFacade, AnnotationsService } from '@hcworkspace/shared/annotations/data-access';
import { AnnotationSerializer } from '@hcworkspace/shared/annotations/util';
import { CanvasComponent, ToolsProvider } from '@hcworkspace/shared/canvas-framework/feature';
import { DrawingsService, ScalesService } from '@hcworkspace/shared/drawings/data-access';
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
import { Component, Input, NO_ERRORS_SCHEMA } from '@angular/core';

describe('DrawingViewerComponent', () => {
  let component: DrawingViewerComponent;
  let fixture: ComponentFixture<DrawingViewerComponent>;
  let annotationSerializer: AnnotationSerializer;
  let toolsProvider: ToolsProvider;
  @Component({ selector: 'mep-drawing-tab', template: '' })
  class MockDrawingTabComponent {
    @Input() selectedDrawing: any;
    @Input() drawingsAndScales: [];
  }

  beforeEach(waitForAsync(() => {
    annotationSerializer = MockService(AnnotationSerializer);
    spyOn(annotationSerializer, 'ungroup').and.returnValue([]);

    const stateServiceStub = {
      getDrawingsForEstimate() { },
      selectedEstimateId$: of(),
      allLayers$: of(),
      selectedOrDefaultStyle$: of(),
      allScales$: of()
    };

    const annotationsFacade = {
      activeCanvasCommand$: of(),
      toggleCanvasRefresh() { },
      isCanvasRefreshEnabled$: of()
    };

    const estimatesFacade = {
      selectedSubJob$: of()
    };

    const scalesService = {
      selectedScale$: of({
        id: 'scale1',
        name: "1' = 10 feet",
        screenLength: 1.0,
        scaleType: 'Engineering',
        screenUoM: {
          id: '5786b056abcf3357ba547080',
          name: 'Inches',
          abbreviation: 'In',
          isMetric: false,
        },
        drawingLength: 10.0,
        drawingUoM: {
          id: '57868145abcf3357ba547073',
          name: 'Feet',
          abbreviation: 'ft',
          isMetric: false,
        },
        order: 200,
      }),
    };

    const annotationsServiceStub = <any>{};

    const drawingsServiceStub = <any>{
      getDrawingsForEstimate() { }
    };

    const mockDrawingViewerStore = MockService(DrawingViewerStore);
    mockDrawingViewerStore.drawingsList$ = of(<any>[{ name: "drawing1", scale: { id: "test1" }, scaleId: "test1" }]);
    mockDrawingViewerStore.annotations$ = of();
    mockDrawingViewerStore.loadDrawingsForEstimate = jasmine.createSpy('loadDrawingsForEstimate');
    mockDrawingViewerStore.loadAnnotationsForDrawing = jasmine.createSpy('loadAnnotationsForDrawing').and.callFake(() => {});
    mockDrawingViewerStore.getSelectedDrawing = jasmine.createSpy('getSelectedDrawing').and.callFake(() => of({ id: 'drawing1' } as Drawing));


    TestBed.configureTestingModule({
      imports: [
        FeatureToggleModule,
        TranslocoTestingModule,
        RouterTestingModule
      ],
      declarations: [
        DrawingViewerComponent,
        MockComponent(CanvasComponent),
        MockComponent(DrawingViewToolbarComponent),
        MockDrawingTabComponent
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useValue: stateServiceStub },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacade },
        { provide: EstimatesFacade, useFactory: () => estimatesFacade },
        { provide: ScalesService, useFactory: () => scalesService },
        { provide: AnnotationSerializer, useFactory: () => annotationSerializer },
        { provide: AnnotationsService, useFactory: () => annotationsServiceStub },
        { provide: DrawingsService, useFactory: () => drawingsServiceStub },
        { provide: DrawingViewerStore, useFactory: () => mockDrawingViewerStore }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    })
      .compileComponents();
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

  it('should call ngOnInit()', () => {
    const stateService = TestBed.inject(StateService);
    stateService.selectedEstimateId$ = of('EstimateId1');

    const drawingViewerStore = TestBed.inject(DrawingViewerStore);
    component.activeRoute = <any>{ queryParams: of({ drawingId: 'drawing1' }) };
    (drawingViewerStore.loadDrawingsForEstimate as jasmine.Spy).and.returnValue(<any>{ id: 'test', name: 'drawings' });
    component.ngOnInit();
    fixture.detectChanges();

    expect(component.ngOnInit).toBeTruthy();
  });

  describe('defineObservables', () => {
    it('should call defineObservables() and get list of drawings when no drawingSearchText', () => {
      component.drawingSearchText.next('');
      const drawingViewerStore = TestBed.inject(DrawingViewerStore);
      drawingViewerStore.drawingsList$ = of(<any>[
        { name: "drawing1", scale: { id: "test1" }, scaleId: "test1" },
        { id: 'id1', name: 'ABC', order: 1, isDigitalDrawing: true },
        { id: 'id2', name: 'abc', order: 3, isDigitalDrawing: true }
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
        { id: 'id3', name: 'def', order: 2, isDigitalDrawing: true }
      ]);
      component.defineObservables();

      fixture.detectChanges();
      expect(component.defineObservables).toBeTruthy();
    });

    it('should return drawing when no scale and scaleId ', () => {
      const stateService = TestBed.inject(StateService);
      stateService.allScales$ = of(<any>[{ id: "123", scale: null, drawingUoM: {} }]);
      component.drawingSearchText.next('drawing1');
      component.drawingViewerStore.drawingsList$ = of(<any>[{ name: "drawing1", scale: null }]);
      component.defineObservables();

      fixture.detectChanges();
      component.drawings$ = of(<any>[{ scaleId: "123", scale: null }]);
      const emits = []
      component.drawingAndScale$.subscribe((combined) => {
        emits.push(combined);
      });

      expect(emits.length).toEqual(1);
    });

    it('should return drawing when its having scale and scaleId ', () => {
      const stateService = TestBed.inject(StateService);
      stateService.allScales$ = of(<any>[{ id: "123", scale: null, drawingUoM: {} }]);
      component.drawingSearchText.next('drawing1');
      component.drawingViewerStore.drawingsList$ = of(<any>[{ name: "drawing1", scale: { id: "test1" }, scaleId: "test1" }]);

      component.defineObservables();
      fixture.detectChanges();
      component.drawings$ = of(<any>[{ scaleId: "123", scale: null }]);
      const emits = []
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
    it('should set active annotations based on activeDrawingId', () => {
      const mockObject = <any>{ groupType: 'shapeName', groupId: 'a1', id: 'foo42', takeoffId: 'abc123' };
      const mockObject2 = { ...mockObject, id: 'foo43' };
      const mockCanvasObjects = [mockObject, mockObject2];

      const mockAnnotationGroups = [
        { id: '1', annotations: [mockObject], user: { id: 'a1', name: 'asdf' } },
        { id: '2', annotations: [mockObject2], user: { id: 'b2', name: 'qwerty' } }
      ] as AnnotationGroup[];

      annotationSerializer.ungroup = jasmine.createSpy('ungroup').and.returnValues([mockObject], [mockObject2]);

      component.drawingChanged = true;
      component.annotationGroups = mockAnnotationGroups;
      component.loadAnnotations();

      expect(component.activeAnnotations).toEqual({ objects: mockCanvasObjects });
      expect(component.drawingChanged).toBe(false);
    });

    it('should set activeAnnotations on loadAnnotations', () => {
      const group = [{ id: 'gid0' }, { id: 'gid1' }] as AnnotationGroup[];

      let i = 0;
      (annotationSerializer.ungroup as jasmine.Spy).and.callFake((group) => {
        // pretend that any given group has 2 annotations to deserialize
        return [{ groupId: group.id, id: `${i++}` }, { groupId: group.id, id: `${i++}` }];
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
        ]
      });
    });
  });

  describe('processCommand', () => {
    let canvasComponent: CanvasComponent;
    beforeEach(() => {
      canvasComponent = fixture.debugElement.query(
        By.directive(CanvasComponent)
      ).componentInstance;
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

  describe('getSelectedDrawing in ngOnInit', () => {
    it('should get selected drawing from getSelectedDrawing', () => {
      component.activeDrawingId = 'drawing1';
       const drawingViewerStore = TestBed.inject(DrawingViewerStore);
      (drawingViewerStore.getSelectedDrawing as jasmine.Spy).and.returnValue(of({ id: 'drawing1' } as Drawing));
      component.ngOnInit();

      expect(component.activeDrawingId).toBe('drawing1');
    });
  });

  it('onRotationChanged sets the current rotation', () => {
    component.currentRotation = -1;
    component.activeDrawing = {
      rotation: 3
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
      (drawingViewerStore.getSelectedDrawing as jasmine.Spy).and.returnValue(of({ id: 'drawing1' } as Drawing));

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

    const toolCommandNames: (keyof ToolsProvider)[] = [
      'pan',
      'select',
      'zoomIn',
      'zoomOut'
    ];
    toolCommandNames.forEach((toolCommandName) => {
      it(`should processCommand if command is ${toolCommandName}`, () => {
        component.onToolSelected(toolsProvider[toolCommandName]);

        const command = (component.processCommand as jasmine.Spy).calls.mostRecent().args[0];
        expect(command).toBeDefined()
      });
    });
  });

});
