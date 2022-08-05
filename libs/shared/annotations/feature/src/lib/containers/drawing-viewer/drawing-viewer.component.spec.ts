import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { AnnotationSerializer } from '@hcworkspace/shared/annotations/util';
import {
  CanvasComponent,
  ToolsProvider,
  StateService as CanvasStateService,
} from '@hcworkspace/shared/canvas-framework/feature';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { RouterTestingModule } from '@angular/router/testing';
import { DrawingViewerComponent } from './drawing-viewer.component';
import { DrawingViewerStore } from './store/drawing-viewer.component.store';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { DrawingViewToolbarComponent } from '../../components/drawing-view-toolbar/drawing-view-toolbar.component';
import { Drawing } from '@hcworkspace/shared/drawings/model';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { MultiWindowModule, MultiWindowService } from 'ngx-multi-window';
import { hot } from 'jasmine-marbles';
import { DrawingViewCanvasToolbarComponent } from '../../components/drawing-view-canvas-toolbar/drawing-view-canvas-toolbar.component';
import { Style } from '@hcworkspace/data-models/estimate-models';
import { CanvasCommand } from '@hcworkspace/shared/canvas-framework/model';

describe('DrawingViewerComponent', () => {
  let component: DrawingViewerComponent;
  let fixture: ComponentFixture<DrawingViewerComponent>;
  let annotationSerializer: AnnotationSerializer;
  let toolsProvider: ToolsProvider;
  let annotationsFacade: AnnotationsFacade;
  let stateService: StateService;
  let canvasStateService: CanvasStateService;
  let mockActivatedRoute: ActivatedRoute;
  let mockDrawingViewerStore: DrawingViewerStore;
  let toastService;

  beforeEach(
    waitForAsync(() => {
      annotationSerializer = <any>{
        ungroup() {},
      };

      stateService = MockService(StateService);
      stateService.selectedEstimateId$ = of(<any>{ id: '123' });
      stateService.allLayers$ = EMPTY;
      stateService.selectedOrDefaultStyle$ = EMPTY;
      stateService.allScales$ = EMPTY;
      stateService.selectedSubJob$ = EMPTY;
      stateService.enableDetachedWindowSelect$ = of(true);
      stateService.selectedOrDefaultStyle$ = EMPTY;
      stateService.allDrawings$ = EMPTY;

      canvasStateService = <any>{};

      annotationsFacade = <any>{
        isCanvasRefreshEnabled$: of(false),
        toggleCanvasRefresh() {},
      };

      toastService = MockService(ToastService);

      mockActivatedRoute = <any>{
        queryParams: of({ drawingId: '1234' }),
      };

      mockDrawingViewerStore = <any>{
        drawingsList$: of(<any>[{ name: 'drawing1', scale: { id: 'test1' }, scaleId: 'test1' }]),
        annotations$: of(<any>[{ id: 123 }]),
        selectedDrawingId$: of(<any>'test'),
        selectedDrawing$: of({ id: 'drawing1' }),
        loadDrawingsForEstimate() {},
        loadAnnotationsForDrawing() {},
        updateSelectedDrawing() {},
      };

      TestBed.overrideComponent(DrawingViewerComponent, {
        set: {
          providers: [
            {
              provide: DrawingViewerStore,
              useValue: mockDrawingViewerStore,
            },
          ],
        },
      });

      TestBed.configureTestingModule({
        imports: [FeatureToggleModule, TranslocoTestingModule, RouterTestingModule, MultiWindowModule],
        declarations: [
          DrawingViewerComponent,
          MockComponent(CanvasComponent),
          MockComponent(DrawingViewToolbarComponent),
          MockComponent(DrawingViewCanvasToolbarComponent),
        ],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: StateService, useValue: stateService },
          { provide: CanvasStateService, useValue: canvasStateService },
          { provide: AnnotationsFacade, useValue: annotationsFacade },
          { provide: AnnotationSerializer, useValue: annotationSerializer },
          { provide: DrawingViewerStore, useValue: mockDrawingViewerStore },
          { provide: ActivatedRoute, useValue: mockActivatedRoute },
          { provide: ToastService, useValue: toastService },
        ],
        schemas: [NO_ERRORS_SCHEMA],
      }).compileComponents();
      toolsProvider = TestBed.inject(ToolsProvider);
    })
  );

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
      component.activeRoute = <any>{ queryParams: of({ drawingId: null }) };
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('1234');
      const drawingViewerStore = TestBed.inject(DrawingViewerStore);
      spyOn(drawingViewerStore, 'loadDrawingsForEstimate');

      component.startSubscriptions();

      expect(drawingViewerStore.loadDrawingsForEstimate).toHaveBeenCalledWith('1234' as string);
    });

    it('should set the active drawing to the one provided by the route parameters ', () => {
      component.activeRoute = <any>{ queryParams: of({ drawingId: 'drawing1' }) };
      const drawingViewerStore = TestBed.inject(DrawingViewerStore);
      spyOn(drawingViewerStore, 'updateSelectedDrawing');
      component.startSubscriptions();

      expect(drawingViewerStore.updateSelectedDrawing).toHaveBeenCalledWith('drawing1');
    });

    it('should get selected drawing from getSelectedDrawing', () => {
      component.activeRoute = <any>{ queryParams: of({ drawingId: 'drawing1' }) };
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const drawingViewerStore = TestBed.inject(DrawingViewerStore);
      drawingViewerStore.selectedDrawingId$ = of('drawing1');
      drawingViewerStore.selectedDrawing$ = of(<any>{ id: 'drawing1' });
      spyOn(annotationsFacade, 'toggleCanvasRefresh');
      spyOn(drawingViewerStore, 'loadAnnotationsForDrawing');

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
      drawingViewerStore.loadAnnotationsForDrawing('drawing1');
      const multiWindowService = TestBed.inject(MultiWindowService);
      spyOn(multiWindowService, 'onMessage').and.returnValue(of(<any>{ data: { drawingId: 'drawing1' } }));

      spyOn(drawingViewerStore, 'loadAnnotationsForDrawing');

      component.startSubscriptions();
      fixture.detectChanges();
      expect(drawingViewerStore.loadAnnotationsForDrawing).toHaveBeenCalled();
    });

    it('should not call loadAnnotationsForDrawing on retrieveNotification when drawingid is different ', () => {
      const drawingViewerStore = TestBed.inject(DrawingViewerStore);
      drawingViewerStore.selectedDrawingId$ = of('drawing-8');
      drawingViewerStore.loadAnnotationsForDrawing('drawing-8');
      const multiWindowService = TestBed.inject(MultiWindowService);
      spyOn(multiWindowService, 'onMessage').and.returnValue(of(<any>{ data: { drawingId: 'drawing2' } }));

      spyOn(drawingViewerStore, 'loadAnnotationsForDrawing');

      fixture.detectChanges();
      expect(drawingViewerStore.loadAnnotationsForDrawing).not.toHaveBeenCalled();
    });

    [true, false].forEach((enableDetachedWindowSelect) => {
      it(`should have displayCanvasToolbar = "${enableDetachedWindowSelect}" when stateService.enableDetachedWindowSelect$ = "${enableDetachedWindowSelect}"`, () => {
        const stateService = TestBed.inject(StateService);
        stateService.enableDetachedWindowSelect$ = of(enableDetachedWindowSelect);

        component.startSubscriptions();

        expect(component.displayCanvasToolbar).toEqual(enableDetachedWindowSelect);
      });
    });

    [true, false].forEach((enableDetachedWindowSelect) => {
      it(`takeoffMasterContainer element should ${
        enableDetachedWindowSelect ? '' : 'NOT '
      } contains dynamic-height when stateService.enableDetachedWindowSelect$ = "${enableDetachedWindowSelect}"`, () => {
        const stateService = TestBed.inject(StateService);
        stateService.enableDetachedWindowSelect$ = of(enableDetachedWindowSelect);

        component.startSubscriptions();
        fixture.detectChanges();

        const takeoffMasterContainer = fixture.debugElement.query(By.css('#takeoffMasterContainer'));

        if (enableDetachedWindowSelect) {
          expect(takeoffMasterContainer.classes['dynamic-height']).toBeTruthy();
        } else {
          expect(takeoffMasterContainer.classes['dynamic-height']).toBeFalsy();
        }
      });
    });

    it('should set active style from state.selectedOrDefaultStyle$', () => {
      const style = { id: 'styleId', name: 'style-name' } as Style;
      stateService.selectedOrDefaultStyle$ = of(style);

      component.startSubscriptions();

      expect(component.activeStyle).toEqual(style);
    });
  });

  describe('defineObservables', () => {
    it('should get list of drawings when no drawingSearchText', () => {
      const stateService = TestBed.inject(StateService);
      component.drawingSearchText.next('');
      const drawingViewerStore = TestBed.inject(DrawingViewerStore);
      const drawings = <any>[
        { name: 'drawing1', scale: { id: 'test1' }, scaleId: 'test1' },
        { id: 'id1', name: 'ABC', order: 1, isDigitalDrawing: true },
        { id: 'id2', name: 'abc', order: 3, isDigitalDrawing: true },
      ];
      stateService.allDrawings$ = hot('a', { a: drawings });

      component.defineObservables();
      fixture.detectChanges();

      expect(component.drawings$).toBeObservable(hot('a', { a: drawings }));
    });

    it('should get list of drawings when it have drawingSearchText', () => {
      const stateService = TestBed.inject(StateService);
      component.drawingSearchText.next('ABC');
      const drawings = <any>[
        { id: 'id1', name: 'ABC', order: 1000000, isDigitalDrawing: true },
        { id: 'id2', name: 'abc', order: 3, isDigitalDrawing: true },
        { id: 'id3', name: 'def', order: 2, isDigitalDrawing: true },
      ];
      stateService.allDrawings$ = hot('a', { a: drawings });
      component.defineObservables();
      fixture.detectChanges();

      expect(component.drawings$).toBeObservable(
        hot('a', {
          a: [
            { id: 'id1', name: 'ABC', order: 1000000, isDigitalDrawing: true },
            { id: 'id2', name: 'abc', order: 3, isDigitalDrawing: true },
          ],
        })
      );
    });

    it('should not return drawings when no drawings in state', () => {
      const stateService = TestBed.inject(StateService);
      component.drawingSearchText.next('');
      const drawingViewerStore = TestBed.inject(DrawingViewerStore);
      stateService.allDrawings$ = hot('a', { a: [] });
      component.defineObservables();
      fixture.detectChanges();

      expect(component.drawings$).toBeObservable(hot('a', { a: [] }));
    });

    it('should return drawing when no scale and scaleId ', () => {
      const stateService = TestBed.inject(StateService);
      stateService.allScales$ = of(<any>[{ id: '123', scale: null, drawingUoM: {} }]);
      component.drawingSearchText.next('drawing1');
      const drawings = <any>[{ name: 'drawing1', scale: undefined }];
      stateService.allDrawings$ = hot('a', { a: drawings });
      component.defineObservables();

      fixture.detectChanges();
      component.drawings$ = of(<any>[{ scaleId: '123', scale: null }]);

      expect(component.drawingAndScale$).toBeObservable(hot('a', { a: drawings }));
    });

    it('should return drawing when its having scale and scaleId ', () => {
      const stateService = TestBed.inject(StateService);
      stateService.allScales$ = of(<any>[{ id: '123', scale: null, drawingUoM: {} }]);
      component.drawingSearchText.next('drawing1');
      const drawings = <any>[{ name: 'drawing1', scale: { id: 'test1' }, scaleId: 'test1' }];
      stateService.allDrawings$ = hot('a', { a: drawings });

      component.defineObservables();
      fixture.detectChanges();
      component.drawings$ = of(<any>[{ scaleId: '123', scale: null }]);

      expect(component.drawingAndScale$).toBeObservable(hot('a', { a: drawings }));
    });
  });

  describe('onDrawingSearchChanged', () => {
    it('should update the observable containing the search text', () => {
      const expected = 'search123';
      component.onDrawingSearchChanged(expected);

      const emits = [];
      component.drawingSearchText$.subscribe((searchText) => {
        emits.push(searchText);
      });
      expect(emits[0]).toEqual(expected);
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

      spyOn(annotationSerializer, 'ungroup').and.returnValues([mockObject], [mockObject2]);

      component.drawingChanged = true;
      component.annotationGroups = mockAnnotationGroups;
      component.loadAnnotations();

      expect(component.activeAnnotations).toEqual({ objects: mockCanvasObjects });
      expect(component.drawingChanged).toBe(false);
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

    it('should set active style on command if it contains the "tool" property', () => {
      const style = { id: 'styleId', name: 'style-name' } as Style;
      component.activeStyle = style;

      const command = { id: 'commandId', name: 'command-name', tool: {} } as CanvasCommand;
      component.processCommand({ ...command });

      const canvasCommandArgs = (canvasComponent.processCommand as jasmine.Spy).calls.mostRecent().args[0];
      expect(canvasCommandArgs).toEqual({ ...command, tool: { style } });
    });

    it('should not set active style on canvas command', () => {
      const style = { id: 'styleId', name: 'style-name' } as Style;
      component.activeStyle = style;

      const command = { id: 'commandId', name: 'command-name' } as CanvasCommand;
      component.processCommand({ ...command });

      const canvasCommandArgs = (canvasComponent.processCommand as jasmine.Spy).calls.mostRecent().args[0];
      expect(canvasCommandArgs).toEqual(command);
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

      const stateService = TestBed.inject(StateService);
      stateService.selectedSubJob$ = of(undefined);
      const changeSpy = spyOn(component, 'loadAnnotations');
      component.ngOnInit();

      expect(changeSpy).toHaveBeenCalled();
    });

    it('should filter annotation Groups based on selected sub job Id', () => {
      spyOn(component, 'loadAnnotations');
      component.drawingChanged = false;

      const groups = <any>[{ id: 'gid0', subJobId: '1' }, { id: 'gid1' }];
      component.drawingViewerStore.annotations$ = of(groups);
      const stateService = TestBed.inject(StateService);
      stateService.selectedSubJob$ = of({ id: '1', name: 'subJob 1' });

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
    it('should call updateSelectedDrawing on drawing change', () => {
      const drawingViewerStore = TestBed.inject(DrawingViewerStore);
      spyOn(drawingViewerStore, 'updateSelectedDrawing');
      component.onSelectedDrawingChanged('drawing1');

      expect(drawingViewerStore.updateSelectedDrawing).toHaveBeenCalled();
    });
  });

  describe('onViewsSelected', () => {
    it(`should set isFilterAndViewsPanelOpen to the value of the event arg
    and set the panel title to views and set showViews to true`, () => {
      component.showViews = false;
      component.isFilterAndViewsPanelOpen = false;
      component.filterAndViewsPanelTitleText = '';

      component.onViewsSelected(true);

      expect(component.isFilterAndViewsPanelOpen).toBe(true);
      expect(component.showViews).toBe(true);
      expect(component.filterAndViewsPanelTitleText).toBe('en.sharedAnnotations.views.views');
    });
  });

  describe('onCancelCurrentTakeoff', () => {
    it('should cancel the current takeoff', () => {
      spyOn(component.cancelCurrentTakeoff, 'emit');
      component.onCancelCurrentTakeoff('test');
      expect(component.cancelCurrentTakeoff.emit).toHaveBeenCalled();
    });
  });

  describe('onFilterAndViewsPanelClose', () => {
    it(`should set isFilterAndViewsPanelOpen to false and
    deselect the view on the drawing toolbar when close it pressed on the slider panel`, () => {
      const deselectSpy = spyOn(component.drawingViewToolbarComponent, 'deselectFiltersAndViews');
      component.isFilterAndViewsPanelOpen = true;

      component.onFilterAndViewsPanelClosed();

      expect(deselectSpy).toHaveBeenCalled();
      expect(component.isFilterAndViewsPanelOpen).toBe(false);
    });
  });
});
