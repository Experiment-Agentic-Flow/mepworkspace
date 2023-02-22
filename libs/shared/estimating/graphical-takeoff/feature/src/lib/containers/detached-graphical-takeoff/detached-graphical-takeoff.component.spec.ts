import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { CanvasComponent } from '@hcworkspace/shared/canvas-framework/feature';
import {
  CanvasCallback,
  CanvasCommand,
  CanvasStyle,
  CANVAS_CALLBACK_NAME,
  TOOL_CATEGORY,
} from '@hcworkspace/shared/canvas-framework/model';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationSerializer } from '@hcworkspace/shared/estimating/annotations/util';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingTabComponent } from '@hcworkspace/shared/estimating/drawings/feature';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { hot } from 'jasmine-marbles';
import { MockComponent, MockService } from 'ng-mocks';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { Message, MultiWindowModule, MultiWindowService } from 'ngx-multi-window';
import { EMPTY, Observable, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { DrawingViewCanvasToolbarComponent } from '../../components/detached-graphical-takeoff/drawing-view-canvas-toolbar/drawing-view-canvas-toolbar.component';
import { DrawingViewToolbarComponent } from '../../../../../../annotations/feature/src/lib/components/drawing-view-toolbar/drawing-view-toolbar.component';
import { FiltersAndViewsPanelComponent } from '../../components/detached-graphical-takeoff/filters-and-views-panel/filters-and-views-panel.component';
import { CanvasCallbackHandler, NotifyHandlerOptions } from '../../services/canvas-callback.handler';
import { DetachedGraphicalTakeoffComponent } from './detached-graphical-takeoff.component';
import { DetachedGraphicalTakeoffStore } from './store/detached-graphical-takeoff.component.store';

describe('DetachedGraphicalTakeoffComponent', () => {
  let component: DetachedGraphicalTakeoffComponent;
  let fixture: ComponentFixture<DetachedGraphicalTakeoffComponent>;

  let annotationSerializer: AnnotationSerializer;
  let annotationsFacade: AnnotationsFacade;
  let stateService: StateService;
  let canvasCallbackHandler: CanvasCallbackHandler;
  let activatedRoute: ActivatedRoute;
  let drawingViewerStore: DetachedGraphicalTakeoffStore;
  let toastService: ToastService;
  let multiWindowService: MultiWindowService;

  beforeEach(waitForAsync(() => {
    annotationSerializer = MockService(AnnotationSerializer);
    spyOnAllFunctions(annotationSerializer);
    (annotationSerializer.ungroup as jasmine.Spy).and.returnValue([]);

    stateService = MockService(StateService);
    stateService.selectedEstimateId$ = of(<any>{ id: '123' });
    stateService.allLayers$ = EMPTY;
    stateService.selectedOrDefaultStyle$ = EMPTY;
    stateService.allScales$ = EMPTY;
    stateService.selectedSubJob$ = EMPTY;
    stateService.enableDetachedWindowSelect$ = of(true);
    stateService.allDrawings$ = EMPTY;
    stateService.drawingsListFilterText$ = EMPTY;

    canvasCallbackHandler = MockService(CanvasCallbackHandler);
    spyOnAllFunctions(canvasCallbackHandler);

    annotationsFacade = MockService(AnnotationsFacade);
    annotationsFacade.annotationGroups$ = EMPTY;
    spyOnAllFunctions(annotationsFacade);

    toastService = MockService(ToastService);
    spyOnAllFunctions(toastService);

    multiWindowService = MockService(MultiWindowService);
    spyOn(multiWindowService, 'onMessage').and.returnValue(EMPTY as Observable<Message>);

    activatedRoute = MockService(ActivatedRoute);
    activatedRoute.queryParams = of({ drawingId: '1234' });

    drawingViewerStore = MockService(DetachedGraphicalTakeoffStore);
    drawingViewerStore.selectedDrawingId$ = of('test');
    drawingViewerStore.selectedDrawing$ = of({ id: 'drawing1' } as Drawing);
    drawingViewerStore.updateSelectedDrawing = jasmine.createSpy();

    TestBed.overrideComponent(DetachedGraphicalTakeoffComponent, {
      set: {
        providers: [
          {
            provide: DetachedGraphicalTakeoffStore,
            useValue: drawingViewerStore,
          },
        ],
      },
    });

    TestBed.configureTestingModule({
      imports: [FeatureToggleModule, TranslocoTestingModule, RouterTestingModule, MultiWindowModule],
      declarations: [
        DetachedGraphicalTakeoffComponent,
        MockComponent(CanvasComponent),
        MockComponent(DrawingViewToolbarComponent),
        MockComponent(DrawingViewCanvasToolbarComponent),
        MockComponent(FiltersAndViewsPanelComponent),
        MockComponent(DrawingTabComponent),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useValue: stateService },
        { provide: CanvasCallbackHandler, useValue: canvasCallbackHandler },
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: AnnotationSerializer, useValue: annotationSerializer },
        { provide: DetachedGraphicalTakeoffStore, useValue: drawingViewerStore },
        { provide: ActivatedRoute, useValue: activatedRoute },
        { provide: ToastService, useValue: toastService },
        { provide: MultiWindowService, useValue: multiWindowService },
      ],
    }).compileComponents();
  }));

  // the "component" variable should be initialized on each test
  // it should not have the "component" variable from previous unit test
  beforeEach(() => {
    component = undefined;
    fixture = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(DetachedGraphicalTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  describe('startSubscriptions', () => {
    it('should set the active drawing to the one provided by the route parameters ', () => {
      activatedRoute.queryParams = of({ drawingId: 'drawing1' });

      createComponent();
      component.startSubscriptions();

      expect(drawingViewerStore.updateSelectedDrawing).toHaveBeenCalledWith('drawing1');
    });

    it('should get selected drawing from getSelectedDrawing', () => {
      activatedRoute.queryParams = of({ drawingId: 'drawing1' });
      drawingViewerStore.selectedDrawingId$ = of('drawing1');
      drawingViewerStore.selectedDrawing$ = of(<any>{ id: 'drawing1' });

      createComponent();
      component.startSubscriptions();

      expect(component.activeDrawing).toEqual({ id: 'drawing1' } as Drawing);
      expect(component.activeAnnotations).toBeNull();
      expect(annotationsFacade.loadAnnotationsForDrawing).toHaveBeenCalled();
    });

    describe('detached messages', () => {
      describe('event = "annotationsUpdated"', () => {
        it('should reload annotations if the message is for current drawing', () => {
          drawingViewerStore.selectedDrawingId$ = of('drawing1');
          (multiWindowService.onMessage as jasmine.Spy).and.returnValue(
            of({ data: { drawingId: 'drawing1' }, event: 'annotationsUpdated' })
          );

          createComponent();

          (annotationsFacade.loadAnnotationsForDrawing as jasmine.Spy).calls.reset();

          component.startSubscriptions();

          expect(annotationsFacade.loadAnnotationsForDrawing).toHaveBeenCalledWith('drawing1');
        });

        it('should not reload annotations if the message is not for current drawing', () => {
          drawingViewerStore.selectedDrawingId$ = of('drawing1');
          (multiWindowService.onMessage as jasmine.Spy).and.returnValue(
            of({ data: { drawingId: 'other-drawing-Id' }, event: 'annotationsUpdated' })
          );

          createComponent();

          (annotationsFacade.loadAnnotationsForDrawing as jasmine.Spy).calls.reset();

          component.startSubscriptions();

          expect(annotationsFacade.loadAnnotationsForDrawing).not.toHaveBeenCalled();
        });
      });
    });

    [true, false].forEach((enableDetachedWindowSelect) => {
      it(`should have displayCanvasToolbar = "${enableDetachedWindowSelect}" when stateService.enableDetachedWindowSelect$ = "${enableDetachedWindowSelect}"`, () => {
        stateService.enableDetachedWindowSelect$ = of(enableDetachedWindowSelect);

        createComponent();
        component.startSubscriptions();

        expect(component.displayCanvasToolbar).toEqual(enableDetachedWindowSelect);
      });
    });

    [true, false].forEach((enableDetachedWindowSelect) => {
      it(`takeoffMasterContainer element should ${
        enableDetachedWindowSelect ? '' : 'NOT '
      } contains dynamic-height when stateService.enableDetachedWindowSelect$ = "${enableDetachedWindowSelect}"`, () => {
        stateService.enableDetachedWindowSelect$ = of(enableDetachedWindowSelect);

        createComponent();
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
      const style = { baseFill: 'pink' } as CanvasStyle;
      stateService.selectedOrDefaultStyle$ = of(style);

      createComponent();
      component.startSubscriptions();

      expect(component.activeStyle).toEqual(style);
    });
  });

  describe('defineObservables', () => {
    it('should get list of drawings when no drawingSearchText', () => {
      createComponent();
      const stateService = TestBed.inject(StateService);
      stateService.drawingsListFilterText$ = of('');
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

    it('drawings$ should only contains the drawings where the name contains the filter text', () => {
      createComponent();
      const drawings = <any>[
        { id: 'id1', name: 'ABC', order: 1000000, isDigitalDrawing: true },
        { id: 'id2', name: 'abc', order: 3, isDigitalDrawing: true },
        { id: 'id3', name: 'def', order: 2, isDigitalDrawing: true },
      ];
      const stateService = TestBed.inject(StateService);
      stateService.drawingsListFilterText$ = of('ABC');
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
      createComponent();
      stateService.drawingsListFilterText$ = of('');
      stateService.allDrawings$ = hot('a', { a: [] });
      component.defineObservables();
      fixture.detectChanges();

      expect(component.drawings$).toBeObservable(hot('a', { a: [] }));
    });

    it('should return drawing when no scale and scaleId ', () => {
      stateService.allScales$ = of(<any>[{ id: '123', scale: null, drawingUoM: {} }]);
      createComponent();
      stateService.drawingsListFilterText$ = of('drawing1');
      const drawings = <any>[{ name: 'drawing1', scale: undefined }];
      stateService.allDrawings$ = hot('a', { a: drawings });
      component.defineObservables();

      fixture.detectChanges();
      component.drawings$ = of(<any>[{ scaleId: '123', scale: null }]);

      expect(component.drawingAndScale$).toBeObservable(hot('a', { a: drawings }));
    });

    it('should return drawing when its having scale and scaleId ', () => {
      stateService.allScales$ = of(<any>[{ id: '123', scale: null, drawingUoM: {} }]);
      createComponent();
      stateService.drawingsListFilterText$ = of('drawing1');
      const drawings = <any>[{ name: 'drawing1', scale: { id: 'test1' }, scaleId: 'test1' }];
      stateService.allDrawings$ = hot('a', { a: drawings });

      component.defineObservables();
      fixture.detectChanges();
      component.drawings$ = of(<any>[{ scaleId: '123', scale: null }]);

      expect(component.drawingAndScale$).toBeObservable(hot('a', { a: drawings }));
    });
  });

  describe('isScaleNotSetOrIso', () => {
    it('should be false if selected drawing scale is metric', () => {
      drawingViewerStore.selectedDrawing$ = of({
        scale: {
          scaleType: ScaleType.Metric,
        } as Scale,
      } as Drawing);

      createComponent();

      expect(component.isScaleNotSetOrIso).toBe(false);
    });

    it('should be true if selected drawing scale is not set', () => {
      drawingViewerStore.selectedDrawing$ = of({
        scale: null,
      } as Drawing);

      createComponent();

      expect(component.isScaleNotSetOrIso).toBe(true);
    });

    it('should be true if selected drawing scale is isometric', () => {
      drawingViewerStore.selectedDrawing$ = of({
        scale: {
          scaleType: ScaleType.NoScale,
        } as Scale,
      } as Drawing);

      createComponent();

      expect(component.isScaleNotSetOrIso).toBe(true);
    });
  });

  describe('hasVisibleAnnotations', () => {
    [null, undefined, false].forEach((value) => {
      it(`should return true for ${value}`, () => {
        const objects = [{ id: 1, hidden: value }];
        createComponent();
        component.activeAnnotations = { objects };

        expect(component.hasVisibleAnnotations).toEqual(true);
      });

      it(`should return false if annotation is hidden`, () => {
        const objects = [{ id: 1, hidden: true }];
        createComponent();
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

      (annotationSerializer.ungroup as jasmine.Spy).and.returnValues([mockObject], [mockObject2]);

      createComponent();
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
      createComponent();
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

  describe('onNotifyUser', () => {
    [CANVAS_CALLBACK_NAME.deleteAnnotationCallBack, CANVAS_CALLBACK_NAME.deletePreventedCallBack].forEach(
      (callbackName) => {
        it(`should use canvasCallbackHandler if callback name is ${callbackName}`, () => {
          const event = { name: callbackName, data: { foo: 'bar' } } as CanvasCallback;

          createComponent();
          component.onNotifyUser(event);

          expect(canvasCallbackHandler.handleNotifyCallback).toHaveBeenCalledWith(event, jasmine.any(Object));
          const options = (canvasCallbackHandler.handleNotifyCallback as jasmine.Spy).calls.mostRecent()
            .args[1] as NotifyHandlerOptions;
          expect(options).toBeDefined();
        });
      }
    );

    describe('cannotDeleteMultiDrawingLinkCallback', () => {
      it('should show warning toast', () => {
        createComponent();
        component.onNotifyUser({} as CanvasCallback);
        const options = (canvasCallbackHandler.handleNotifyCallback as jasmine.Spy).calls.mostRecent()
          .args[1] as NotifyHandlerOptions;
        options.cannotDeleteMultiDrawingLinkCallback();

        expect(toastService.warning).toHaveBeenCalledWith('en.sharedAnnotations.multiPageRun.toast.deleteWarning');
      });
    });
  });

  describe('onDataChanged', () => {
    it('should call canvasCallbackHandler.handleDataCallback', () => {
      createComponent();
      const data = {
        objects: [],
        groupCount: { countedLength: 456.25 },
        options: { runEnded: false, isNew: false },
      };
      const fakeEvent = {
        action: 'save',
        data,
      };

      component.activeDrawing = { id: 'drawingId' } as Drawing;
      component.onDataChanged(fakeEvent);

      expect(canvasCallbackHandler.handleDataCallback).toHaveBeenCalledWith(fakeEvent, {}, 'drawingId');
    });
  });

  describe('annotationGroups$ subscribe in ngOnInit', () => {
    it('should set value for annotationGroups', () => {
      const groups = <any>[{ id: 'gid0', subJobId: 'subJobId' }, { id: 'gid1' }];
      annotationsFacade.annotationGroups$ = of(groups);
      stateService.selectedSubJob$ = of(undefined);

      createComponent();
      const changeSpy = spyOn(component, 'loadAnnotations');
      component.ngOnInit();

      expect(changeSpy).toHaveBeenCalled();
    });

    it('should filter annotation groups based on selected sub job Id', () => {
      createComponent();
      spyOn(component, 'loadAnnotations');
      component.drawingChanged = false;

      const groups = [{ id: 'gid0', subJobId: '1' }, { id: 'gid1' }] as AnnotationGroup[];
      annotationsFacade.annotationGroups$ = of(groups);
      stateService.selectedSubJob$ = of({ id: '1', name: 'subJob 1' });

      component.drawingChanged = true;
      component.startSubscriptions();
      expect(component.loadAnnotations).toHaveBeenCalled();
    });
  });

  describe('onToolSelected', () => {
    it('should process given command', () => {
      createComponent();
      spyOn(component, 'processCommand');

      const command = {
        category: TOOL_CATEGORY.commands,
        name: 'test-command-name',
      } as CanvasCommand;
      component.onToolSelected(command);

      expect(component.processCommand).toHaveBeenCalledWith(command);
    });
  });

  describe('onSelectedDrawingChanged', () => {
    it('should call updateSelectedDrawing on drawing change', () => {
      createComponent();
      component.onSelectedDrawingChanged('drawing1');

      expect(drawingViewerStore.updateSelectedDrawing).toHaveBeenCalled();
    });
  });

  describe('onViewsSelected', () => {
    it(`should set isFilterAndViewsPanelOpen to the value of the event arg
    and set the panel title to views and set showViewsPanel to true`, () => {
      createComponent();
      component.showDrawingsPanel = true;
      component.showViewsPanel = false;
      component.isFilterAndViewsPanelOpen = false;
      component.filterAndViewsPanelTitleText = '';

      component.onViewsSelected(true);

      expect(component.isFilterAndViewsPanelOpen).toBe(true);
      expect(component.showViewsPanel).toBe(true);
      expect(component.showDrawingsPanel).toBe(false);
      expect(component.filterAndViewsPanelTitleText).toBe('en.sharedAnnotations.views.views');
    });
  });

  describe('onDrawingsSelected', () => {
    it(`should set isFilterAndViewsPanelOpen to the value of the event arg
    and set the panel title to views and set showDrawingsPanel to true`, () => {
      createComponent();
      component.showDrawingsPanel = false;
      component.showViewsPanel = true;
      component.isFilterAndViewsPanelOpen = false;
      component.filterAndViewsPanelTitleText = '';

      component.onDrawingsSelected(true);

      expect(component.isFilterAndViewsPanelOpen).toBe(true);
      expect(component.showViewsPanel).toBe(false);
      expect(component.showDrawingsPanel).toBe(true);
      expect(component.filterAndViewsPanelTitleText).toBe('en.sharedAnnotations.drawingsPanel.drawings');
    });
  });

  describe('onCancelCurrentTakeoff', () => {
    it('should cancel the current takeoff', () => {
      createComponent();
      spyOn(component.cancelCurrentTakeoff, 'emit');

      component.onCancelCurrentTakeoff('test');

      expect(component.cancelCurrentTakeoff.emit).toHaveBeenCalled();
    });
  });

  describe('onFilterAndViewsPanelClose', () => {
    it(`should set isFilterAndViewsPanelOpen to false and
    deselect the view on the drawing toolbar when close it pressed on the slider panel`, () => {
      createComponent();
      const deselectSpy = spyOn(component.drawingViewToolbarComponent, 'deselectFiltersAndViews');
      component.isFilterAndViewsPanelOpen = true;

      component.onFilterAndViewsPanelClosed();

      expect(deselectSpy).toHaveBeenCalled();
      expect(component.isFilterAndViewsPanelOpen).toBe(false);
    });
  });
});
