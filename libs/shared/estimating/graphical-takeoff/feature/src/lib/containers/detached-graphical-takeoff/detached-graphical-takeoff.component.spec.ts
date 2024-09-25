import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  Annotation,
  AnnotationGroup,
  AnnotationGroupType,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationSerializer } from '@hcworkspace/shared/estimating/annotations/util';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingTabComponent } from '@hcworkspace/shared/estimating/drawings/feature';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import {
  CANVAS_CALLBACK_NAME,
  COMMAND,
  CanvasCallback,
  CanvasCommand,
  TOOL_CATEGORY,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { Message, MultiWindowModule, MultiWindowService } from 'ngx-multi-window';
import { EMPTY, Observable, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AddImageComponent } from '../../components/add-image/add-image.component';
import { CanvasNavigationToolbarComponent } from '../../components/canvas-navigation-toolbar/canvas-navigation-toolbar.component';
import { CanvasComponent } from '../../components/canvas/canvas.component';
import { CanvasLayoutComponent } from '../../components/canvas/layout/canvas-layout.component';
import { DetachedGraphicalTakeoffToolbarComponent } from '../../components/detached-graphical-takeoff-toolbar/detached-graphical-takeoff-toolbar.component';
import { FiltersAndViewsPanelComponent } from '../../components/filters-and-views-panel/filters-and-views-panel.component';
import { GraphicalTakeoffKeyboardShortcutConfig } from '../../components/keyboard-shortcuts/graphical-takeoff-keyboard-shortcut.config';
import {
  KeyboardShortcutData,
  KeyboardShortcutsComponent,
} from '../../components/keyboard-shortcuts/keyboard-shortcuts.component';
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
  let keyboardShortcutConfig: GraphicalTakeoffKeyboardShortcutConfig;

  beforeEach(async () => {
    annotationSerializer = MockService(AnnotationSerializer);
    spyOnAllFunctions(annotationSerializer);
    (annotationSerializer.ungroup as jasmine.Spy).and.returnValue([]);

    stateService = MockService(StateService);
    stateService.selectedEstimateId$ = of(<any>{ id: '123' });
    stateService.selectedSubJob$ = EMPTY;
    stateService.allActiveDrawings$ = EMPTY;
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

    keyboardShortcutConfig = MockService(GraphicalTakeoffKeyboardShortcutConfig, {
      cancelRun: { description: 'cancelRun' } as KeyboardShortcutData,
      copy: { description: 'copy' } as KeyboardShortcutData,
      paste: { description: 'paste' } as KeyboardShortcutData,
      undo: { description: 'undo' } as KeyboardShortcutData,
      uncount: { description: 'uncount' } as KeyboardShortcutData,
      disconnect: { description: 'disconnect' } as KeyboardShortcutData,
      togglePolarOverride: { description: 'togglePolarOverride' } as KeyboardShortcutData,
      addToRun: { description: 'addToRun' } as KeyboardShortcutData,
    });
    spyOn(keyboardShortcutConfig, 'combineKeyboardShortcuts').and.callFake((shortcuts: KeyboardShortcutData[]) => {
      return {
        description: shortcuts.map((a) => a.description).join(' + '),
      } as KeyboardShortcutData;
    });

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

    await TestBed.configureTestingModule({
      imports: [
        FeatureToggleModule,

        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        RouterTestingModule,
        MultiWindowModule,
      ],
      declarations: [
        DetachedGraphicalTakeoffComponent,
        MockComponent(CanvasComponent),
        MockComponent(CanvasLayoutComponent),
        MockComponent(CanvasNavigationToolbarComponent),
        MockComponent(DetachedGraphicalTakeoffToolbarComponent),
        MockComponent(FiltersAndViewsPanelComponent),
        MockComponent(DrawingTabComponent),
        MockComponent(AddImageComponent),
        MockComponent(KeyboardShortcutsComponent),
      ],
      providers: [
        { provide: StateService, useValue: stateService },
        { provide: CanvasCallbackHandler, useValue: canvasCallbackHandler },
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: AnnotationSerializer, useValue: annotationSerializer },
        { provide: DetachedGraphicalTakeoffStore, useValue: drawingViewerStore },
        { provide: ActivatedRoute, useValue: activatedRoute },
        { provide: ToastService, useValue: toastService },
        { provide: MultiWindowService, useValue: multiWindowService },
        { provide: GraphicalTakeoffKeyboardShortcutConfig, useValue: keyboardShortcutConfig },
      ],
    }).compileComponents();
  });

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
        const objects = [{ id: '1', hidden: value }] as UngroupedAnnotation[];
        createComponent();
        component.activeAnnotations = objects;

        expect(component.hasVisibleAnnotations).toEqual(true);
      });

      it(`should return false if annotation is hidden`, () => {
        const objects = [{ id: '1', hidden: true }] as UngroupedAnnotation[];
        createComponent();
        component.activeAnnotations = objects;

        expect(component.hasVisibleAnnotations).toEqual(false);
      });
    });
  });

  describe('loadAnnotations', () => {
    it('should set active annotations based on drawingId', () => {
      const mockObject = {
        groupType: AnnotationGroupType.manualCountTakeoff,
        groupId: 'a1',
        id: 'foo42',
        takeoffId: 'abc123',
        order: 1,
      } as UngroupedAnnotation;
      const mockObject2 = { ...mockObject, id: 'foo43', order: 2 } as UngroupedAnnotation;
      const mockCanvasObjects = [mockObject, mockObject2] as UngroupedAnnotation[];

      const mockAnnotationGroups = [
        { id: '1', annotations: [mockObject as Annotation], user: { id: 'a1', name: 'asdf' }, order: 1 },
        { id: '2', annotations: [mockObject2 as Annotation], user: { id: 'b2', name: 'qwerty', order: 2 } },
      ] as AnnotationGroup[];

      (annotationSerializer.ungroup as jasmine.Spy).and.returnValues([mockObject], [mockObject2]);

      createComponent();
      component.drawingChanged = true;
      component.annotationGroups = mockAnnotationGroups;
      component.loadAnnotations();

      expect(component.activeAnnotations).toEqual(mockCanvasObjects);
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

    it('should set isOpenAddImage = true when the command is addImage', () => {
      const command = <CanvasCommand>{
        id: 'command-id',
        command: COMMAND.addImage,
      };

      createComponent();
      component.processCommand(command);

      expect(component.isOpenAddImage).toBe(true);
      expect(canvasComponent.processCommand).not.toHaveBeenCalled();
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

        expect(toastService.warning).toHaveBeenCalledWith('sharedAnnotations.multiPageRun.toast.deleteWarning');
      });
    });

    describe('changeDrawingCallBack', () => {
      it('should update the selected drawing', () => {
        createComponent();

        fixture.detectChanges();

        component.onNotifyUser({
          name: CANVAS_CALLBACK_NAME.changeDrawingCallBack,
          data: 'drawingId',
        } as CanvasCallback);

        expect(drawingViewerStore.updateSelectedDrawing).toHaveBeenCalledWith('drawingId');
      });

      it('should not update the selected drawing if not changeDrawingCallBack', () => {
        createComponent();

        fixture.detectChanges();

        component.onNotifyUser({
          name: CANVAS_CALLBACK_NAME.filterAnnotationByTakeoffIds,
          data: 'drawingId',
        } as CanvasCallback);

        expect(drawingViewerStore.updateSelectedDrawing).not.toHaveBeenCalledWith('drawingId');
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
      component.filterAndViewsPanelTitleText = '';

      component.onViewsSelected(true);

      expect(component.showViewsPanel).toBe(true);
      expect(component.showDrawingsPanel).toBe(false);
      expect(component.filterAndViewsPanelTitleText).toBe('sharedAnnotations.views.views');
    });
  });

  describe('onDrawingsSelected', () => {
    it(`should set isFilterAndViewsPanelOpen to the value of the event arg
    and set the panel title to views and set showDrawingsPanel to true`, () => {
      createComponent();
      component.showDrawingsPanel = false;
      component.showViewsPanel = true;
      component.filterAndViewsPanelTitleText = '';

      component.onDrawingsSelected(true);

      expect(component.showViewsPanel).toBe(false);
      expect(component.showDrawingsPanel).toBe(true);
      expect(component.filterAndViewsPanelTitleText).toBe('sharedAnnotations.drawingsPanel.drawings');
    });
  });

  describe('onFilterAndViewsPanelClose', () => {
    it(`should set isFilterAndViewsPanelOpen to false and
    deselect the view on the drawing toolbar when close it pressed on the slider panel`, () => {
      createComponent();
      const deselectSpy = spyOn(component.drawingViewToolbarComponent, 'deselectFiltersAndViews');

      component.onFilterAndViewsPanelClosed();

      expect(deselectSpy).toHaveBeenCalled();
    });
  });

  describe('keyboardShortcutsDataSource', () => {
    it('should include keyboard shortcuts in order', () => {
      createComponent();

      expect(component.keyboardShortcutsDataSource).toEqual([
        keyboardShortcutConfig.cancelRun,
        keyboardShortcutConfig.copy,
        keyboardShortcutConfig.paste,
        keyboardShortcutConfig.undo,
        keyboardShortcutConfig.disconnect,
        keyboardShortcutConfig.uncount,
        { description: 'uncount + disconnect' } as KeyboardShortcutData,
        keyboardShortcutConfig.togglePolarOverride,
        { description: 'togglePolarOverride + uncount' } as KeyboardShortcutData,
        keyboardShortcutConfig.addToRun,
      ]);
    });
  });
});
