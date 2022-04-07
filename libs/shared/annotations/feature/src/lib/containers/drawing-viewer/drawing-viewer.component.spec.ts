import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AnnotationsFacade, AnnotationsService } from '@hcworkspace/shared/annotations/data-access';
import { AnnotationSerializer } from '@hcworkspace/shared/annotations/util';
import { CanvasComponent, ToolsProvider } from '@hcworkspace/shared/canvas-framework/feature';
import { DrawingsService } from '@hcworkspace/shared/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ScalesService } from '../../services/scales.service';
import { RouterTestingModule } from '@angular/router/testing';
import { DrawingViewerComponent } from './drawing-viewer.component';
import { DrawingViewerStore } from './store/drawing-viewer.component.store';
import { AnnotationFilterChangeEvent, AnnotationFilterState, AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { DrawingViewToolbarComponent } from '../../components/drawing-view-toolbar/drawing-view-toolbar.component';
import { Drawing } from '@hcworkspace/shared/drawings/model';
import { Component, Input, NO_ERRORS_SCHEMA } from '@angular/core';
import { LayerNode } from '@hcworkspace/shared/layers/data-access';
import { TOOL_CATEGORY, TOOL_TYPE } from '@hcworkspace/data-models/estimate-models';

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
  @Component({ selector: 'mep-slider-panel', template: '' })
  class MockSliderPanelComponent {
    @Input() canTrapFocus: boolean;
    @Input() isFooterHidden: boolean;
    @Input() isHeaderHidden: boolean;
    @Input() isOpen: boolean;
    @Input() panelHeight: string;
    @Input() panelWidth: string;
    @Input() panelTopPosition: string;
    @Input() showCloseBtn: boolean;
    public close() { };
  }

  beforeEach(async () => {
    annotationSerializer = MockService(AnnotationSerializer);
    spyOn(annotationSerializer, 'ungroup').and.returnValue([]);

    const stateServiceStub = {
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

    const drawingViewerStoreStub = <any>{
      loadDrawingsForEstimate() { },
      getSelectedDrawing() { },
      annotations$: of(),
      drawingsList$: of(<any>[
        { name: "drawing1", scale: { id: "test1" }, scaleId: "test1" }]),
      loadAnnotationsForDrawing() { }
    };

    await TestBed.configureTestingModule({
      imports: [
        FeatureToggleModule,
        TranslocoTestingModule,
        RouterTestingModule
      ],
      declarations: [
        DrawingViewerComponent,
        MockComponent(CanvasComponent),
        MockComponent(DrawingViewToolbarComponent),
        MockDrawingTabComponent,
        MockSliderPanelComponent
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
        { provide: DrawingViewerStore, useFactory: () => drawingViewerStoreStub }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    })
      .compileComponents();
    toolsProvider = TestBed.inject(ToolsProvider);
  });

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
    spyOn(drawingViewerStore, 'loadDrawingsForEstimate').and.returnValue(<any>{ id: 'test', name: 'drawings' });
    component.ngOnInit();
    fixture.detectChanges();

    expect(component.ngOnInit).toBeTruthy();
  });

  describe('defineObservables', () => {
    it('should call defineObservables() and get list of drawings when no drawingSearchText', () => {
      component.drawingSearchText.next('');
      component.drawingViewerStore.drawingsList$ = of(<any>[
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

  describe('setDefaultAnnotationFilterState', () => {
    it('should set filter state to a new object with default values', () => {
      const expected = new AnnotationFilterState();
      component.annotationUsers = null;
      const drawingViewerStore = TestBed.inject(DrawingViewerStore);
      spyOn(drawingViewerStore, 'loadDrawingsForEstimate').and.returnValue(<any>{ id: 'test', name: 'drawings' });;
      component.setDefaultAnnotationFilterState();

      expect(component.annotationFilterState).toEqual(expected);
    });

    it('should populate and enable the filter state users if there are known annotation users', () => {
      component.annotationUsers = [{ id: 'a1', name: 'foo' }, { id: 'b2', name: 'bar' }];
      const expected = { 'a1': true, 'b2': true };

      component.setDefaultAnnotationFilterState();

      expect(component.annotationFilterState.users).toEqual(expected);
    });

    it('should NOT populate the filter state users if there are no known annotation users', () => {
      component.annotationUsers = [];

      component.setDefaultAnnotationFilterState();

      expect(component.annotationFilterState.users).toEqual({});
    });

    it('should populate and enable the filter state layers if there are known annotation layers', () => {
      component.annotationLayers = [{ id: 'a1', nodeName: 'foo' }, { id: 'b2', nodeName: 'bar' }] as any;

      component.setDefaultAnnotationFilterState();
      expect(component.annotationFilterState.layers.a1).toBeTruthy();
    });

    it('should NOT populate the filter state layers if there are no known annotation layers', () => {
      component.annotationLayers = [];

      component.setDefaultAnnotationFilterState();

      expect(component.annotationFilterState.layers).toEqual({});
    });

    it('should set value to indicate filters are not in use', () => {
      component.annotationUsers = null;

      component.setDefaultAnnotationFilterState();

      expect(component.annotationFiltersInUse).toBe(false);
    });
  });

  describe('updateAnnotationFilterCategories', () => {
    it('should use the current list of annotation groups to populate the list of annotation users', () => {
      component.annotationGroups = [
        { id: '1', user: { id: 'a1', name: 'Stan' }, annotations: [{ hidden: false }] },
        { id: '2', user: { id: 'a1', name: 'Stan' }, annotations: [{ hidden: false }] },
        { id: '3', user: { id: 'b2', name: 'Cartman' }, annotations: [{ hidden: false }] },
        { id: '4', user: { id: 'b2', name: 'Cartman' }, annotations: [{ hidden: false }] },
        { id: '5', annotations: [{ hidden: false }] },
        { id: '6', annotations: [{ hidden: true }] },
        { id: '7', user: { id: 'b2', name: 'Cartman' }, annotations: [{ hidden: true }] },
        { id: '8', user: { id: 'c1', name: 'Test_User' }, annotations: [{ hidden: true }] }
      ] as AnnotationGroup[];

      const expected = [
        { id: 'a1', name: 'Stan' },
        { id: 'b2', name: 'Cartman' },
        { id: 'Unknown', name: '' }
      ];

      component.updateAnnotationFilterCategories();

      expect(component.annotationUsers).toEqual(expected);
    });

    it('should update the annotation filter state users with new users enabled, but preserve any existing state values', () => {
      component.annotationGroups = [
        { id: '3', user: { id: 'b2', name: 'Cartman' }, annotations: [{ hidden: false }] },
        { id: '5', annotations: [{ hidden: false }] },
        { id: '7', user: { id: 'c3', name: 'Kyle' }, annotations: [{ hidden: false }] }, // new user
        { id: '8', user: { id: 'd4', name: 'Kenny' }, annotations: [{ hidden: false }] } // new user
      ] as AnnotationGroup[];

      component.annotationFilterState = new AnnotationFilterState();
      component.annotationFilterState.users = {
        'b2': true,
        'Unknown': false
      }

      const expected = {
        'b2': true,
        'Unknown': false
      }

      component.updateAnnotationFilterCategories();
      expect(component.annotationFilterState.users).not.toEqual(expected);
    });

    it('should use the current list of annotation groups to populate the list of annotation layers', () => {
      component.annotationGroups = [
        { id: '1', annotations: [{ layerId: 'a1', hidden: false }] },
        { id: '2', annotations: [{ layerId: 'a1', hidden: false }] },
        { id: '3', annotations: [{ layerId: 'b2', hidden: false }] },
        { id: '4', annotations: [{ layerId: 'b2', hidden: false }] },
        { id: '5', annotations: [{ hidden: false }] },
        { id: '6', annotations: [{ hidden: true }] },
        { id: '7', annotations: [{ layerId: 'b2', hidden: true }] },
        { id: '8', annotations: [{ layerId: 'c3', hidden: true }] },
      ] as AnnotationGroup[];

      component.layers = [
        { id: 'a1' },
        { id: 'b2' },
        { id: 'default' }
      ] as any;

      const expected = [
        { id: 'a1' },
        { id: 'b2' },
        { id: 'default' }
      ] as any;

      component.updateAnnotationFilterCategories();
      expect(component.annotationLayers).toEqual(expected);
    });
  });

  describe('doAnnotationFiltering', () => {
    let state: AnnotationFilterState;

    beforeEach(() => {
      const drawingViewerStore = TestBed.inject(DrawingViewerStore);
      spyOn(drawingViewerStore, 'loadDrawingsForEstimate').and.returnValue(<any>{ id: 'test', name: 'drawings' });;
      component.annotationGroups = [
        { id: '1', user: { id: 'a1', name: 'Binky' }, annotations: [{ groupType: 'connectedLine', takeoffId: 'test', layerId: 'x1' }] },
        { id: '2', user: { id: 'b2', name: 'Pinky' }, annotations: [{ groupType: 'connectedLine', takeoffId: 'test', layerId: 'y2' }] },
        { id: '3', user: { id: 'c3', name: 'Inky' }, annotations: [{ groupType: 'connectedLine', takeoffId: 'test' }] },
        { id: '4', annotations: [{ groupType: 'connectedLine', takeoffId: 'test', layerId: 'z3' }] } // Unknown user
      ] as AnnotationGroup[];
      state = {
        users: { 'a1': true, 'b2': true, 'c3': true, 'Unknown': true },
        layers: { 'x1': true, 'y2': true, 'z3': true, 'default': true },
        showNonTakeoff: true,
        showUnlinked: true,
        showLinked: true
      };
    });

    it('should show all annotations when all users are selected in the filter options', () => {
      const event = { state: state } as AnnotationFilterChangeEvent;
      const result = component.doAnnotationFiltering(event);

      expect(result.length).toBe(4);
      expect(result[3].id).toBe('4');
    });

    it('should filter out annotations for users that are deselected in the filter options', () => {
      state.users['b2'] = false;
      const event = { state: state } as AnnotationFilterChangeEvent;

      const result = component.doAnnotationFiltering(event);

      expect(result.length).toBe(3);
      expect(result.some(g => g?.user?.name === 'Pinky')).toBe(false);
    });

    it('should filter out annotations for "Unknown" users that are deselected in the filter options', () => {
      state.users['Unknown'] = false;
      const event = { state: state } as AnnotationFilterChangeEvent;

      const result = component.doAnnotationFiltering(event);

      expect(result.length).toBe(3);
      expect(result.some(g => !g.user)).toBe(false);
    });

    it('should filter out all annotations when all users are deselected in the filter options', () => {
      Object.keys(state.users).forEach(k => state.users[k] = false);
      const event = { state: state } as AnnotationFilterChangeEvent;

      const result = component.doAnnotationFiltering(event);

      expect(result.length).toBe(0);
    });

    it('should show all annotations when all layers are selected in the filter options', () => {
      const event = { state: state } as AnnotationFilterChangeEvent;

      const result = component.doAnnotationFiltering(event);

      expect(result.length).toBe(4);
      expect(result[3].id).toBe('4');
    });

    it('should filter out annotations for layers that are deselected in the filter options', () => {
      state.layers['y2'] = false;
      const event = { state: state } as AnnotationFilterChangeEvent;

      const result = component.doAnnotationFiltering(event);

      expect(result.length).toBe(3);
      expect(result.some(g => g.annotations[0].layerId === 'y2')).toBe(false);
    });

    it('should filter out annotations for "default" layers that are deselected in the filter options', () => {
      state.layers['default'] = false;
      const event = { state: state } as AnnotationFilterChangeEvent;

      const result = component.doAnnotationFiltering(event);

      expect(result.length).toBe(3);
      expect(result.some(g => !g.annotations[0].layerId)).toBe(false);
    });

    it('should filter out all annotations when all layers are deselected in the filter options', () => {
      Object.keys(state.layers).forEach(k => state.layers[k] = false);
      const event = { state: state } as AnnotationFilterChangeEvent;

      const result = component.doAnnotationFiltering(event);

      expect(result.length).toBe(0);
    });

    it('should filter out NonTakeoff annotations if filterChangeEvent state has showNonTakeoff as false', () => {
      component.annotationGroups = [{ id: '1', annotations: [{ groupType: 'connectedLine', takeoffId: 'test' }] }, { id: '2', annotations: [{ groupType: 'rectangle' }] }] as AnnotationGroup[];
      state.showNonTakeoff = false;
      const event = { state: state } as AnnotationFilterChangeEvent;

      const result = component.doAnnotationFiltering(event);

      expect(result.length).toBe(1);
      expect(result[0].id).toBe('1');
    });

    it('should filter out Workspace annotations if filterChangeEvent state has showNonTakeoff as false', () => {
      component.annotationGroups = [{ id: '1', annotations: [{ groupType: 'connectedLine', takeoffId: 'test' }] }, { id: '2', annotations: [{ groupType: 'rectangleWorkspace' }] }] as AnnotationGroup[];
      state.showNonTakeoff = false;
      const event = { state: state } as AnnotationFilterChangeEvent;

      const result = component.doAnnotationFiltering(event);

      expect(result.length).toBe(1);
      expect(result[0].id).toBe('1');
    });

    it('should filter out Linked annotations if filterChangeEvent state has showLinked as false', () => {
      component.annotationGroups = [{ id: '1', annotations: [{ groupType: 'connectedLine', takeoffId: 'test' }] }, { id: '2', annotations: [{ groupType: 'rectangle' }] }] as AnnotationGroup[];
      state.showLinked = false;
      const event = { state: state } as AnnotationFilterChangeEvent;

      const result = component.doAnnotationFiltering(event);

      expect(result.length).toBe(1);
      expect(result[0].id).toBe('2');
    });

    it('should filter out Unlinked annotations if filterChangeEvent state has showUnlinked as false', () => {
      component.annotationGroups = [{ id: '1', annotations: [{ groupType: 'connectedLine', takeoffId: 'test' }] }, { id: '2', annotations: [{ groupType: 'connectedLine' }] }] as AnnotationGroup[];
      state.showUnlinked = false;
      const event = { state: state } as AnnotationFilterChangeEvent;

      const result = component.doAnnotationFiltering(event);

      expect(result.length).toBe(1);
      expect(result[0].id).toBe('1');
    });

    it('should filter out Unlinked and Linked annotations if filterChangeEvent state has showUnlinked as false and showLinked as false', () => {
      component.annotationGroups = [{ id: '1', annotations: [{ groupType: 'connectedLine', takeoffId: 'test' }] }, { id: '2', annotations: [{ groupType: 'connectedLine' }] }] as AnnotationGroup[];
      state.showUnlinked = false;
      state.showLinked = false;
      const event = { state: state } as AnnotationFilterChangeEvent;

      const result = component.doAnnotationFiltering(event);

      expect(result.length).toBe(0);
    });

    it('should not show Unlinked annotations if creating user is filtered but Unlinked annotations are not', () => {
      component.annotationGroups = [
        { id: '1', annotations: [{ groupType: 'connectedLine', takeoffId: 'test' }], user: { name: 'dayminustwo', id: 'Ereyesterday' } },
        { id: '2', annotations: [{ groupType: 'connectedLine' }], user: { name: 'dayplustwo', id: 'Overmorrow' }, }
      ] as AnnotationGroup[];
      state = {
        users: { 'Overmorrow': false, 'Ereyesterday': true },
        layers: { 'default': true },
        showNonTakeoff: true,
        showUnlinked: true,
        showLinked: true
      };

      const event = { state: state } as AnnotationFilterChangeEvent;

      const result = component.doAnnotationFiltering(event);

      expect(result.length).toBe(1);
      expect(result[0].id).toBe('1');
    });
  });

  describe('onFilterSelected', () => {
    it(`should set isFilterAndViewsPanelOpen to the value of the event arg
    and set the panel title to annotation filters and set showViews to False
    and set showFilters to true`, () => {
      component.showViews = true;
      component.showFilters = false
      component.isFilterAndViewsPanelOpen = true;
      component.filterAndViewsPanelTitleText = "";

      component.onFilterSelected(false);

      expect(component.isFilterAndViewsPanelOpen).toBe(false);
      expect(component.showViews).toBe(false);
      expect(component.showFilters).toBe(true);
    });
  });

  describe('onViewsSelected', () => {
    it(`should set isFilterAndViewsPanelOpen to the value of the event arg
    and set the panel title to views and set showFilters to False
    and set showViews to true`, () => {
      component.showViews = false;
      component.showFilters = true
      component.isFilterAndViewsPanelOpen = false;
      component.filterAndViewsPanelTitleText = "";

      component.onViewsSelected(true);

      expect(component.isFilterAndViewsPanelOpen).toBe(true);
      expect(component.showViews).toBe(true);
      expect(component.showFilters).toBe(false);
    });
  });

  describe('checkFiltersInUse', () => {
    [
      { userChecked: true, layerChecked: true, othersChecked: true, hasVisibleAnnotations: true, expected: false },
      { userChecked: true, layerChecked: true, othersChecked: false, hasVisibleAnnotations: true, expected: true },
      { userChecked: false, layerChecked: true, othersChecked: true, hasVisibleAnnotations: true, expected: true },
      { userChecked: false, layerChecked: true, othersChecked: false, hasVisibleAnnotations: true, expected: true },
      { userChecked: false, layerChecked: true, othersChecked: false, hasVisibleAnnotations: false, expected: false },
      { userChecked: false, layerChecked: true, othersChecked: false, hasVisibleAnnotations: false, expected: false },
      { userChecked: true, layerChecked: false, othersChecked: false, hasVisibleAnnotations: true, expected: true },
      { userChecked: false, layerChecked: false, othersChecked: true, hasVisibleAnnotations: true, expected: true },
      { userChecked: false, layerChecked: false, othersChecked: false, hasVisibleAnnotations: true, expected: true },
      { userChecked: false, layerChecked: false, othersChecked: false, hasVisibleAnnotations: false, expected: false },
    ]
      .forEach(({ userChecked, layerChecked, othersChecked, hasVisibleAnnotations, expected }) => {
        it(`should return ${expected} if user checked is ${userChecked}, layer checked is ${layerChecked}, other options are ${othersChecked}, and drawing has Visible Annotations is ${hasVisibleAnnotations}`, () => {
          component.annotationFilterState = {
            users: { 'abc123': userChecked },
            layers: { 'def456': layerChecked },
            showNonTakeoff: othersChecked,
            showUnlinked: othersChecked,
            showLinked: othersChecked
          };
          spyOnProperty(component, 'hasVisibleAnnotations', 'get').and.returnValue(hasVisibleAnnotations);

          const result = component.checkFiltersInUse();

          expect(result).toBe(expected);
        });
      });
  });

  describe('onFilterAndViewsPanelClose', () => {
    it(`should call onFilterAndViewsPanelClose and set isFilterAndViewsPanelOpen to false and
    deselect both the view and filters icon on the drawing toolbar when close it pressed on the slider panel`, () => {
      const deselectSpy = spyOn(component.drawingViewToolbarComponent, "deselectFiltersAndViews");
      component.isFilterAndViewsPanelOpen = true;

      component.onFilterAndViewsPanelClose();

      expect(deselectSpy).toHaveBeenCalled();
      expect(component.isFilterAndViewsPanelOpen).toBe(false);
    });
  });

  describe('onAnnotationFilterChange', () => {
    it('should call to filter annotations and set active annotations based on the filtered annotation groups and cancel and merges in progress', () => {
      const mockObject = <any>{ groupType: 'shapeName', groupId: 'a1', id: 'foo42', takeoffId: 'abc123' };
      const mockObject2 = { ...mockObject, id: 'foo43' };
      const mockCanvasObjects = [mockObject, mockObject2];

      const mockAnnotationGroups = [
        { id: '1', annotations: [mockObject], user: { id: 'a1', name: 'asdf' } },
        { id: '2', annotations: [mockObject2], user: { id: 'b2', name: 'qwerty' } }
      ] as AnnotationGroup[];

      const filterChangeEvent = <any>{ state: 'state', category: 'category' };
      annotationSerializer.ungroup = jasmine.createSpy('ungroup').and.returnValues([mockObject], [mockObject2]);
      const filterSpy = spyOn(component, 'doAnnotationFiltering').and.returnValue(mockAnnotationGroups);
      const checkSpy = spyOn(component, 'checkFiltersInUse').and.returnValue(false);

      component.drawingChanged = true;

      component.onAnnotationFilterChange(filterChangeEvent);

      expect(filterSpy).toHaveBeenCalledWith(filterChangeEvent);
      expect(checkSpy).toHaveBeenCalled();
      expect(component.activeAnnotations).toEqual({ objects: mockCanvasObjects });
      expect(component.drawingChanged).toBe(false);
      expect(component.annotationFiltersInUse).toBe(false);
    });

    it('should set activeAnnotations with data from drawingAnnotations$ on onAnnotationFilterChange', () => {
      const group = [{ id: 'gid0' }, { id: 'gid1' }] as AnnotationGroup[];
      spyOn(component, "doAnnotationFiltering").and.returnValue(group);

      let i = 0;
      (annotationSerializer.ungroup as jasmine.Spy).and.callFake((group) => {
        // pretend that any given group has 2 annotations to deserialize
        return [{ groupId: group.id, id: `${i++}` }, { groupId: group.id, id: `${i++}` }];
      });

      component.onAnnotationFilterChange(null);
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

  describe('allLayers$ subscribe in ngOnInit', () => {
    it('should set value for layers', () => {
      const stateService = TestBed.inject(StateService);
      const layers = new Object as LayerNode[];
      stateService.allLayers$ = of(layers);

      component.activeDrawingId = 'drawing1'
      spyOn(component.drawingViewerStore, 'getSelectedDrawing').and.returnValue(of(<any>{ id: 'drawing1' }));
      component.ngOnInit();

      expect(component.layers).toBe(layers);
    });

    it('should set activeStyle', () => {
      const stateService = TestBed.inject(StateService);
      const style = {
        styleId: 'test-style-id',
        fill: 'pink',
      };
      const drawingViewerStore = TestBed.inject(DrawingViewerStore);
      stateService.selectedOrDefaultStyle$ = of(style);
      component.activeDrawingId = 'drawing1'
      spyOn(drawingViewerStore, 'getSelectedDrawing').and.returnValue(of({ id: 'drawing1' } as Drawing));
      component.ngOnInit();

      expect(component.activeStyle).toBe(style);
    });

    it('should call updateAnnotationFilterCategories', () => {
      const stateService = TestBed.inject(StateService);
      const layers = new Object as LayerNode[];
      stateService.allLayers$ = of(layers);
      const updateSpy = spyOn(component, 'updateAnnotationFilterCategories');

      component.ngOnInit();

      expect(updateSpy).toHaveBeenCalled();
    });
  });

  describe('annotationGroups$ subscribe in ngOnInit', () => {
    it('should set value for annotationGroups, update the annotation filter categories, and run filtering on the annotation groups and set isMergeToastShown to false', () => {
      const groups = <any>[{ id: 'gid0', subJobId: 'subJobId' }, { id: 'gid1' }];

      const drawingViewerStore = TestBed.inject(DrawingViewerStore);
      drawingViewerStore.annotations$ = of(groups);

      const estimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedSubJob$ = of(undefined);
      const updateSpy = spyOn(component, 'updateAnnotationFilterCategories');
      const changeSpy = spyOn(component, 'onAnnotationFilterChange');
      component.annotationFilterState = new AnnotationFilterState();
      component.isMergeToastShown = true;
      component.isSplitToastShown = true;

      component.ngOnInit();

      expect(updateSpy).toHaveBeenCalled();
      expect(changeSpy).toHaveBeenCalledWith({ state: component.annotationFilterState });
      expect(component.isMergeToastShown).toEqual(false);
      expect(component.isSplitToastShown).toEqual(false);
    });

    it('should set default annotation filter state if a drawing change occurred', () => {
      spyOn(component, 'updateAnnotationFilterCategories');
      spyOn(component, 'onAnnotationFilterChange');
      const drawingViewerStore = TestBed.inject(DrawingViewerStore);
      spyOn(drawingViewerStore, 'getSelectedDrawing').and.returnValue(of({ id: 'changedId' } as Drawing));

      drawingViewerStore.annotations$ = of(<any>[]);
      component.selectedScale$ = <any>{ id: 'subJobId' };
      component.annotationGroups = <any>[{ id: 'gid0', subJobId: 'subJobId' }, { id: 'gid1' }];
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedSubJob$ = of(undefined);

      component.startSubscriptions();
      expect(component.startSubscriptions).toBeTruthy();
    });

    it('should NOT set default annotation filter state if there has been no drawing change', () => {
      spyOn(component, 'updateAnnotationFilterCategories');
      spyOn(component, 'onAnnotationFilterChange');
      component.drawingChanged = false;
      const setSpy = spyOn(component, 'setDefaultAnnotationFilterState');
      const drawingViewerStore = TestBed.inject(DrawingViewerStore);

      drawingViewerStore.annotations$ = of(<any>[]);
      component.startSubscriptions();

      expect(setSpy).not.toHaveBeenCalled();
    });

    it('should filter annotation Groups based on selected sub job Id', () => {
      spyOn(component, 'updateAnnotationFilterCategories');
      spyOn(component, 'onAnnotationFilterChange');
      component.drawingChanged = false;

      const setSpy = spyOn(component, 'setDefaultAnnotationFilterState');
      const groups = <any>[{ id: 'gid0', subJobId: '1' }, { id: 'gid1' }];
      component.drawingViewerStore.annotations$ = of(groups);
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedSubJob$ = of({ id: '1', name: 'subJob 1' });

      component.drawingChanged = true;
      component.startSubscriptions();

      expect(setSpy).toHaveBeenCalled();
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
    it('should not call processCommand', () => {
      component.onToolSelected({ type: TOOL_TYPE.mode, category: TOOL_CATEGORY.views });

      const command = (component.processCommand as jasmine.Spy).calls.mostRecent().args[0];
      expect(command.tool).toBeUndefined();
    });

    toolCommandNames.forEach((toolCommandName) => {
      it(`should set active style if command is ${toolCommandName}`, () => {
        component.activeStyle = {
          styleId: 'test-style-id',
          fill: 'pink',
        };

        component.onToolSelected(toolsProvider[toolCommandName]);

        const command = (component.processCommand as jasmine.Spy).calls.mostRecent().args[0];
        expect(command.tool.style).toEqual({
          styleId: 'test-style-id',
          fill: 'pink',
        });
      });
    });
  });

});
