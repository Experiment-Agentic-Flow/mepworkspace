import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  Annotation,
  AnnotationGroup,
  AnnotationGroupType,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationSerializer } from '@hcworkspace/shared/estimating/annotations/util';
import { ViewsPanelComponent } from '@hcworkspace/shared/estimating/drawing-views/feature';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { DrawingTabComponent } from '@hcworkspace/shared/estimating/drawings/feature';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { AddEndpointComponent } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import {
  CanvasTool,
  LeftCanvasPanelContext,
  LeftCanvasPanelType,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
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
import { DrawingsListPanelComponent } from '../../components/drawings-list-panel/drawings-list-panel.component';
import { HoverPanelComponent } from '../../components/hover-panel/hover-panel.component';
import { GraphicalTakeoffKeyboardShortcutConfig } from '../../components/keyboard-shortcuts/graphical-takeoff-keyboard-shortcut.config';
import {
  KeyboardShortcutData,
  KeyboardShortcutsComponent,
} from '../../components/keyboard-shortcuts/keyboard-shortcuts.component';
import { DetachedGraphicalTakeoffComponent } from './detached-graphical-takeoff.component';

describe('DetachedGraphicalTakeoffComponent', () => {
  let component: DetachedGraphicalTakeoffComponent;
  let fixture: ComponentFixture<DetachedGraphicalTakeoffComponent>;

  let annotationSerializer: AnnotationSerializer;
  let annotationsFacade: AnnotationsFacade;
  let stateService: StateService;
  let activatedRoute: ActivatedRoute;
  let drawingsApi: DrawingsApi;
  let toastService: ToastService;
  let multiWindowService: MultiWindowService;
  let keyboardShortcutConfig: GraphicalTakeoffKeyboardShortcutConfig;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let authenticateApi: AuthenticateApi;

  beforeEach(async () => {
    authenticateApi = MockService(AuthenticateApi, {
      get userId() {
        return signal('userId');
      },
      userName$: of('userName'),
    });
    spyOnAllFunctions(authenticateApi);

    annotationSerializer = MockService(AnnotationSerializer);
    spyOnAllFunctions(annotationSerializer);
    (annotationSerializer.ungroup as jest.Mock).mockReturnValue([]);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      canvasTool: signal<CanvasTool>(undefined),
      leftCanvasPanelContext: signal<LeftCanvasPanelContext>({ type: LeftCanvasPanelType.None }),
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    stateService = MockService(StateService);
    stateService.selectedEstimateId$ = of(<any>{ id: '123' });
    stateService.selectedSubJob$ = EMPTY;
    stateService.allActiveDrawings$ = EMPTY;
    stateService.drawingsListFilterText$ = EMPTY;

    annotationsFacade = MockService(AnnotationsFacade);
    annotationsFacade.annotationGroups$ = EMPTY;
    spyOnAllFunctions(annotationsFacade);

    toastService = MockService(ToastService);
    spyOnAllFunctions(toastService);

    multiWindowService = MockService(MultiWindowService);
    jest.spyOn(multiWindowService, 'onMessage').mockReturnValue(EMPTY as Observable<Message>);

    activatedRoute = MockService(ActivatedRoute);
    activatedRoute.queryParams = of({ drawingId: '1234' });

    drawingsApi = MockService(DrawingsApi, {
      selectedDrawing$: of({ id: 'drawing1' } as Drawing),
      selectDrawing: jest.fn() as any,
    });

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
    jest
      .spyOn(keyboardShortcutConfig, 'combineKeyboardShortcuts')
      .mockImplementation((shortcuts: KeyboardShortcutData[]) => {
        return {
          description: shortcuts.map((a) => a.description).join(' + '),
        } as KeyboardShortcutData;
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
        MockComponent(AddEndpointComponent),
        MockComponent(CanvasComponent),
        MockComponent(CanvasLayoutComponent),
        MockComponent(CanvasNavigationToolbarComponent),
        MockComponent(DetachedGraphicalTakeoffToolbarComponent),
        MockComponent(DrawingTabComponent),
        MockComponent(AddImageComponent),
        MockComponent(KeyboardShortcutsComponent),
        MockComponent(DrawingsListPanelComponent),
        MockComponent(ViewsPanelComponent),
        MockComponent(HoverPanelComponent),
      ],
      providers: [
        { provide: ActivatedRoute, useValue: activatedRoute },
        { provide: AnnotationSerializer, useValue: annotationSerializer },
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: GraphicalTakeoffKeyboardShortcutConfig, useValue: keyboardShortcutConfig },
        { provide: MultiWindowService, useValue: multiWindowService },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: StateService, useValue: stateService },
        { provide: ToastService, useValue: toastService },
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

  describe('signal effects', () => {
    it('should set isOpenAddImage = true when the tool name is image', () => {
      const toolSignal = signal({ name: AnnotationGroupType.arrow } as CanvasTool);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(toolSignal);

      createComponent();

      expect(component.isOpenAddImage).toBeFalse();

      toolSignal.set({ name: AnnotationGroupType.image } as CanvasTool);
      fixture.detectChanges();

      expect(component.isOpenAddImage).toBeTrue();
    });

    it('should set leftCanvasPanelTitleText based on leftCanvasPanelContext', () => {
      const leftCanvasPanelContextSignal = signal<LeftCanvasPanelContext>({ type: LeftCanvasPanelType.None });
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'leftCanvasPanelContext')
        .mockImplementation(leftCanvasPanelContextSignal);

      createComponent();

      expect(component.leftCanvasPanelTitleText()).toBeNull();

      leftCanvasPanelContextSignal.set({ type: LeftCanvasPanelType.Drawings });
      fixture.detectChanges();
      expect(component.leftCanvasPanelTitleText()).toBe('sharedAnnotations.drawingsPanel.drawings');

      leftCanvasPanelContextSignal.set({ type: LeftCanvasPanelType.AnnotationFilters });
      fixture.detectChanges();
      expect(component.leftCanvasPanelTitleText()).toBe('sharedAnnotations.filters.annotationFilters');

      leftCanvasPanelContextSignal.set({ type: LeftCanvasPanelType.Views });
      fixture.detectChanges();
      expect(component.leftCanvasPanelTitleText()).toBe('sharedAnnotations.views.views');

      leftCanvasPanelContextSignal.set({ type: LeftCanvasPanelType.Debug });
      fixture.detectChanges();
      expect(component.leftCanvasPanelTitleText()).toBe('Debug');
    });
  });

  describe('startSubscriptions', () => {
    it('should set the active drawing to the one provided by the route parameters ', () => {
      activatedRoute.queryParams = of({ drawingId: 'drawing1' });

      createComponent();
      component.startSubscriptions();

      expect(drawingsApi.selectDrawing).toHaveBeenCalledWith('drawing1');
    });

    it('should get selected drawing from getSelectedDrawing', () => {
      activatedRoute.queryParams = of({ drawingId: 'drawing1' });
      drawingsApi.selectedDrawing$ = of(<any>{ id: 'drawing1' });

      createComponent();
      component.startSubscriptions();

      expect(component.activeDrawing).toEqual({ id: 'drawing1' } as Drawing);
      expect(component.activeAnnotations).toBeNull();
      expect(annotationsFacade.loadAnnotationsForDrawing).toHaveBeenCalled();
    });

    describe('detached messages', () => {
      describe('event = "annotationsUpdated"', () => {
        it('should reload annotations if the message is for current drawing', () => {
          (multiWindowService.onMessage as jest.Mock).mockReturnValue(
            of({ data: { drawingId: 'drawing1' }, event: 'annotationsUpdated' })
          );

          createComponent();

          (annotationsFacade.loadAnnotationsForDrawing as jest.Mock).mockReset();

          component.startSubscriptions();

          expect(annotationsFacade.loadAnnotationsForDrawing).toHaveBeenCalledWith('drawing1');
        });

        it('should not reload annotations if the message is not for current drawing', () => {
          (multiWindowService.onMessage as jest.Mock).mockReturnValue(
            of({ data: { drawingId: 'other-drawing-Id' }, event: 'annotationsUpdated' })
          );

          createComponent();

          (annotationsFacade.loadAnnotationsForDrawing as jest.Mock).mockReset();

          component.startSubscriptions();

          expect(annotationsFacade.loadAnnotationsForDrawing).not.toHaveBeenCalled();
        });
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

      (annotationSerializer.ungroup as jest.Mock).mockReturnValueOnce([mockObject]).mockReturnValueOnce([mockObject2]);

      createComponent();
      component.drawingChanged = true;
      component.annotationGroups = mockAnnotationGroups;
      component.loadAnnotations();

      expect(component.activeAnnotations).toEqual(mockCanvasObjects);
      expect(component.drawingChanged).toBe(false);
    });
  });

  describe('annotationGroups$ subscribe in ngOnInit', () => {
    it('should set value for annotationGroups', () => {
      const groups = <any>[{ id: 'gid0', subJobId: 'subJobId' }, { id: 'gid1' }];
      annotationsFacade.annotationGroups$ = of(groups);
      stateService.selectedSubJob$ = of(undefined);

      createComponent();
      const changeSpy = jest.spyOn(component, 'loadAnnotations');
      component.ngOnInit();

      expect(changeSpy).toHaveBeenCalled();
    });

    it('should filter annotation groups based on selected sub job Id', () => {
      createComponent();
      jest.spyOn(component, 'loadAnnotations').mockImplementation(() => {});
      component.drawingChanged = false;

      const groups = [{ id: 'gid0', subJobId: '1' }, { id: 'gid1' }] as AnnotationGroup[];
      annotationsFacade.annotationGroups$ = of(groups);
      stateService.selectedSubJob$ = of({ id: '1', name: 'subJob 1' });

      component.drawingChanged = true;
      component.startSubscriptions();
      expect(component.loadAnnotations).toHaveBeenCalled();
    });
  });

  describe('onSelectedDrawingChanged', () => {
    it('should call updateSelectedDrawing on drawing change', () => {
      createComponent();
      component.onSelectedDrawingChanged({ id: 'drawing1' } as Drawing);

      expect(drawingsApi.selectDrawing).toHaveBeenCalledWith('drawing1');
    });
  });

  describe('closeLeftCanvasPanel', () => {
    it(`should reset left navigation context`, () => {
      createComponent();

      component.closeLeftCanvasPanel();

      expect(sharedGraphicalTakeoffFacade.toggleLeftCanvasPanel).toHaveBeenCalledExactlyOnceWith({
        type: LeftCanvasPanelType.None,
      });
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

  describe('defaultUserSettings', () => {
    it('should return default user settings', () => {
      createComponent();

      expect(component.defaultUserSettings).toEqual({
        userId: 'userId',
        userName: 'userName',
      });
    });
  });
});
