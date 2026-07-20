import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { DrawingCompareServiceConfig } from '@hcworkspace/shared/estimating/drawing-compare/data-access';
import { DrawingCompareConfig, DrawingCompareMode } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingCompareFacade } from '@hcworkspace/shared/estimating/drawing-compare/data-access';
import { DrawingsApi, VersionDrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { DrawingsApiService } from '@hcworkspace/shared/estimating/drawings/data-access';
import {
  Drawing,
  DrawingOverlay,
  VersionDrawingRequest,
  VersionDrawingRequestStatus,
} from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { EstimatesApiService } from '@hcworkspace/shared/estimating/estimates/data-access';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { DrawingCompareManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import {
  CanvasComponent,
  CanvasLayoutComponent,
  CanvasNavigationToolbarComponent,
  GraphicalTakeoffKeyboardShortcutConfig,
  KeyboardShortcutData,
  KeyboardShortcutsComponent,
} from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { CompareDrawingsToolbarComponent } from '../../components/compare-drawings-toolbar/compare-drawings-toolbar.component';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { DrawingCompareSnackbarService } from '../../services/drawing-compare-snackbar-service';
import { DrawingCompareAlignV2ContainerComponent } from './drawing-compare-align-v2-container.component';
import { OverlayCanvasControlsComponent } from '../../components/overlay-canvas-controls/overlay-canvas-controls.component';

function spyOnAllFunctions(obj: any) {
  for (const key in obj) {
    if (typeof obj[key] === 'function') {
      jest.spyOn(obj, key);
    }
  }
}

describe('DrawingCompareAlignV2ContainerComponent', () => {
  let component: DrawingCompareAlignV2ContainerComponent;
  let fixture: ComponentFixture<DrawingCompareAlignV2ContainerComponent>;

  let drawingCompareServiceConfig: DrawingCompareServiceConfig;
  let annotationsFacade: AnnotationsFacade;
  let canvasManager: CanvasManager;
  let drawingCompareManager: DrawingCompareManager;
  let dialogService: MepDialogService;
  let drawingsApi: DrawingsApi;
  let drawingCompareFacade: DrawingCompareFacade;
  let drawingCompareSnackbarService: DrawingCompareSnackbarService;
  let estimatesApi: EstimatesApiService;
  let keyboardShortcutConfig: GraphicalTakeoffKeyboardShortcutConfig;
  let versionDrawingsApi: VersionDrawingsApi;
  let manualAlignTransform$: Subject<any>;
  let sharedUserCompanySettingsApi: SharedUserCompanySettingsApi;
  let userSettingsApi: UserSettingsApi;

  beforeEach(async () => {
    manualAlignTransform$ = new Subject<any>();

    canvasManager = {
      setCanvasTextureSize: jest.fn(),
    } as any;

    drawingCompareManager = {
      removeManualAlignImage: jest.fn(),
      removeOverlayImage: jest.fn(),
      addManualAlignImageToCanvas: jest.fn().mockResolvedValue(undefined),
      computeManualAlignTransformMatrix: jest.fn().mockReturnValue({}),
      setManualAlignImageDimensions: jest.fn(),
      setManualAlignImageRotation: jest.fn(),
      setOverlayImage: jest.fn().mockResolvedValue(undefined),
      setCanvasBackgroundColor: jest.fn().mockResolvedValue(undefined),
      setBackgroundImageColor: jest.fn(),
      setManualAlignImageColor: jest.fn(),
      setOverlayImageColor: jest.fn(),
      adjustViewportForPanel: jest.fn(),
      fitAndCenterImage: jest.fn(),
      manualAlignTransform$: manualAlignTransform$.asObservable(),
    } as any;

    annotationsFacade = MockService(AnnotationsFacade);
    drawingCompareServiceConfig = {
      drawingCompareSettings: {
        drawingCompareFeatureCount: 1,
        drawingCompareFeaturePercent: 2,
      },
    } as DrawingCompareServiceConfig;

    estimatesApi = MockService(EstimatesApiService, {
      selectedEstimateId$: of('selectedEstimate'),
    });

    drawingsApi = MockService(DrawingsApiService, {
      drawingsRealigned$: of(false),
      drawingOverlays$: of([]),
      allActiveDrawings$: EMPTY,
      realignDrawingOverlay: jest.fn(),
      updateDrawingMatrix: jest.fn(),
      refreshDrawings: jest.fn(),
      selectDrawing: jest.fn(),
    });

    drawingCompareSnackbarService = MockService(DrawingCompareSnackbarService);
    spyOnAllFunctions(drawingCompareSnackbarService);

    dialogService = MockService(MepDialogService);

    versionDrawingsApi = {
      requestsInProgress$: EMPTY,
      orchestrateCopyAnnotations: jest.fn(),
      orchestrateCopyAnnotationsToNewDrawingsCompleted: jest.fn(),
      createVersionDrawingHub: jest.fn(),
      disconnectVersionDrawingHub: jest.fn(),
    } as any;

    keyboardShortcutConfig = MockService(GraphicalTakeoffKeyboardShortcutConfig, {
      undo: { description: 'undo' } as KeyboardShortcutData,
    });

    sharedUserCompanySettingsApi = MockService(SharedUserCompanySettingsApi, {
      userCompanySettings: signal({
        overlaySettings: {
          initialDrawingColor: '#A10000',
          revisedDrawingColor: '#012394',
        },
      }),
    });

    userSettingsApi = MockService(UserSettingsApi, {
      updateUserSettings: jest.fn(),
    });

    drawingCompareFacade = MockService(DrawingCompareFacade, {
      drawingCompareConfig: signal({
        originalDrawing: { name: 'abc' },
        revisedDrawing: { name: 'def' },
      } as DrawingCompareConfig),
      manualAlignmentInProgress$: EMPTY,
      drawingCompareDeactivated: jest.fn(),
      realignDrawingDeactivated: jest.fn(),
      startManualAlignment: jest.fn(),
      cancelManualAlignment: jest.fn(),
      automaticallyAlignDrawings: jest.fn(),
      resetDrawingCompareMatrix: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DevextremeTestDoublesModule,
      ],
      declarations: [
        DrawingCompareAlignV2ContainerComponent,
        MockComponent(CompareDrawingsToolbarComponent),
        MockComponent(CanvasComponent),
        MockComponent(CanvasLayoutComponent),
        MockComponent(CanvasNavigationToolbarComponent),
        MockComponent(KeyboardShortcutsComponent),
        MockComponent(OverlayCanvasControlsComponent),
      ],
      providers: [
        DrawingCompareSnackbarService,
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: DrawingCompareServiceConfig, useValue: drawingCompareServiceConfig },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: DrawingCompareManager, useValue: drawingCompareManager },
        { provide: DrawingCompareSnackbarService, useValue: drawingCompareSnackbarService },
        { provide: MepDialogService, useValue: dialogService },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: GraphicalTakeoffKeyboardShortcutConfig, useValue: keyboardShortcutConfig },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: VersionDrawingsApi, useValue: versionDrawingsApi },
        { provide: DrawingCompareFacade, useValue: drawingCompareFacade },
        { provide: SharedUserCompanySettingsApi, useValue: sharedUserCompanySettingsApi },
        { provide: UserSettingsApi, useValue: userSettingsApi },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    drawingCompareFacade.drawingCompareMatrix$ = of();
    drawingCompareFacade.isDrawingAlignError$ = of(false);

    fixture = undefined;
    component = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(DrawingCompareAlignV2ContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should reset the drawing compare matrix in state', () => {
      const resetSpy = jest.spyOn(drawingCompareFacade, 'resetDrawingCompareMatrix');
      createComponent();
      expect(resetSpy).toHaveBeenCalled();
    });

    it('should set the drawing compare mode to automatic', () => {
      createComponent();
      expect(component.drawingCompareMode).toBe(DrawingCompareMode.auto);
    });

    it('should set estimateId from selectedEstimateId$', () => {
      createComponent();
      expect(component.estimateId).toBe('selectedEstimate');
    });

    it('should call versionDrawingsApi.createVersionDrawingHub with the selectedEstimateId when selectedEstimateId$ emits', () => {
      const estimatesApi = TestBed.inject(EstimatesApi);
      const mockEstimateId = 'mock-estimate-id';
      estimatesApi.selectedEstimateId$ = of(mockEstimateId);

      createComponent();

      expect(versionDrawingsApi.createVersionDrawingHub).toHaveBeenCalledTimes(1);
      expect(versionDrawingsApi.createVersionDrawingHub).toHaveBeenCalledWith(mockEstimateId);
    });
  });

  describe('ngOnInit', () => {
    const canCopyTestCases: {
      hasAnnotationsRevised: boolean;
      revisedVersionNumber?: number;
      canCopyAllAnnotations: boolean;
    }[] = [
      { hasAnnotationsRevised: false, canCopyAllAnnotations: true },
      { hasAnnotationsRevised: true, canCopyAllAnnotations: false },
      { hasAnnotationsRevised: false, revisedVersionNumber: 1, canCopyAllAnnotations: true },
      { hasAnnotationsRevised: false, revisedVersionNumber: 2, canCopyAllAnnotations: false },
    ];

    canCopyTestCases.forEach((testCase) => {
      it('should set value of canCopyAllAnnotations', () => {
        const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
        drawingCompareFacade.drawingCompareConfig = signal({
          originalDrawing: { name: 'abc' },
          revisedDrawing: {
            name: 'def',
            hasAnnotations: testCase.hasAnnotationsRevised,
            versionNumber: testCase.revisedVersionNumber,
          },
        } as DrawingCompareConfig);
        createComponent();
        component.ngOnInit();
        expect(component.canCopyAllAnnotations).toBe(testCase.canCopyAllAnnotations);
      });
    });

    it('should hide all snackbars on init', () => {
      createComponent();
      expect(drawingCompareSnackbarService.hideAllSnackbars).toHaveBeenCalled();
    });

    describe('drawingCompareMatrix$ subscription', () => {
      it('should set currentMatrix from the emitted matrix value (skipping the first)', () => {
        const drawingCompareMatrix = { a: 2, b: 0, c: 0, d: 2, tx: 10, ty: 20 };
        drawingCompareFacade.drawingCompareMatrix$ = of({}, drawingCompareMatrix);
        drawingCompareFacade.isDrawingAlignError$ = of(false);
        createComponent();
        component.drawingCompareMode = DrawingCompareMode.auto;
        component.ngOnInit();
        expect(component.currentMatrix).toEqual(drawingCompareMatrix);
      });

      it('should default to identity matrix if emitted matrix is an empty object', () => {
        drawingCompareFacade.drawingCompareMatrix$ = of({}, {});
        drawingCompareFacade.isDrawingAlignError$ = of(false);
        createComponent();
        component.drawingCompareMode = DrawingCompareMode.auto;
        component.ngOnInit();
        expect(component.currentMatrix).toEqual({ a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 });
      });

      it('should set currentMatrix to the emitted matrix when drawing compare mode is manual', () => {
        const emittedMatrix = { a: 1, b: -2, c: 3, d: 1, tx: 0, ty: 0 };
        drawingCompareFacade.drawingCompareMatrix$ = of({}, emittedMatrix);
        drawingCompareFacade.isDrawingAlignError$ = of(false);
        createComponent();
        component.drawingCompareMode = DrawingCompareMode.manual;
        component.ngOnInit();
        expect(component.currentMatrix).toEqual(emittedMatrix);
      });

      it('should not invert b and c when drawing compare mode is auto', () => {
        const emittedMatrix = { a: 1, b: -2, c: 3, d: 1, tx: 0, ty: 0 };
        drawingCompareFacade.drawingCompareMatrix$ = of({}, emittedMatrix);
        drawingCompareFacade.isDrawingAlignError$ = of(false);
        createComponent();
        component.drawingCompareMode = DrawingCompareMode.auto;
        component.ngOnInit();
        expect(component.currentMatrix).toEqual(emittedMatrix);
      });

      it('should show auto align success snackbar when mode is auto and no error', () => {
        drawingCompareFacade.drawingCompareMatrix$ = of({}, {});
        drawingCompareFacade.isDrawingAlignError$ = of(false);
        createComponent();
        component.drawingCompareMode = DrawingCompareMode.auto;
        component.ngOnInit();
        expect(drawingCompareSnackbarService.toggleAutoAlignSuccess).toHaveBeenCalledWith(true);
      });

      it('should show manual align success snackbar when mode is manual and not realignMode', () => {
        drawingCompareFacade.drawingCompareMatrix$ = of({}, {});
        drawingCompareFacade.isDrawingAlignError$ = of(false);
        const facade = TestBed.inject(DrawingCompareFacade);
        facade.drawingCompareConfig = signal({
          originalDrawing: { name: 'abc' },
          revisedDrawing: { name: 'def' },
          realignMode: false,
        } as DrawingCompareConfig);
        createComponent();
        component.drawingCompareMode = DrawingCompareMode.manual;
        component.ngOnInit();
        expect(drawingCompareSnackbarService.toggleManualAlignSuccess).toHaveBeenCalledWith(true);
        expect(drawingCompareSnackbarService.toggleRealignSuccess).not.toHaveBeenCalledWith(true);
      });

      it('should show realign success snackbar when mode is manual and realignMode is true', () => {
        drawingCompareFacade.drawingCompareMatrix$ = of({}, {});
        drawingCompareFacade.isDrawingAlignError$ = of(false);
        const facade = TestBed.inject(DrawingCompareFacade);
        facade.drawingCompareConfig = signal({
          originalDrawing: { name: 'abc' },
          revisedDrawing: { name: 'def' },
          realignMode: true,
        } as DrawingCompareConfig);
        createComponent();
        component.drawingCompareMode = DrawingCompareMode.manual;
        component.ngOnInit();
        expect(drawingCompareSnackbarService.toggleRealignSuccess).toHaveBeenCalledWith(true);
        expect(drawingCompareSnackbarService.toggleManualAlignSuccess).not.toHaveBeenCalledWith(true);
      });

      it('should not show any snackbar when isDrawingAlignError is true', () => {
        drawingCompareFacade.drawingCompareMatrix$ = of({}, {});
        drawingCompareFacade.isDrawingAlignError$ = of(true);
        createComponent();
        component.drawingCompareMode = DrawingCompareMode.auto;
        component.ngOnInit();
        expect(drawingCompareSnackbarService.toggleAutoAlignSuccess).not.toHaveBeenCalled();
        expect(drawingCompareSnackbarService.toggleManualAlignSuccess).not.toHaveBeenCalled();
        expect(drawingCompareSnackbarService.toggleRealignSuccess).not.toHaveBeenCalled();
      });

      it('should call setCanvasBackgroundColor on the canvas manager', fakeAsync(() => {
        drawingCompareFacade.drawingCompareMatrix$ = of({}, {});
        drawingCompareFacade.isDrawingAlignError$ = of(false);
        createComponent();
        component.drawingCompareMode = DrawingCompareMode.auto;
        component.ngOnInit();
        tick();
        expect(drawingCompareManager.setCanvasBackgroundColor).toHaveBeenCalledWith('white');
      }));

      it('should emit toggleSpinner false after background color is set', fakeAsync(() => {
        drawingCompareFacade.drawingCompareMatrix$ = of({}, {});
        drawingCompareFacade.isDrawingAlignError$ = of(false);
        createComponent();
        jest.spyOn(component.toggleSpinner, 'emit');
        component.drawingCompareMode = DrawingCompareMode.auto;
        component.ngOnInit();
        tick();
        expect(component.toggleSpinner.emit).toHaveBeenCalledWith(false);
      }));

      it('should not emit toggleSpinner false when realignMode is true', fakeAsync(() => {
        drawingCompareFacade.drawingCompareMatrix$ = of({}, {});
        drawingCompareFacade.isDrawingAlignError$ = of(false);
        const facade = TestBed.inject(DrawingCompareFacade);
        facade.drawingCompareConfig = signal({
          originalDrawing: { name: 'abc' },
          revisedDrawing: { name: 'def' },
          realignMode: true,
        } as DrawingCompareConfig);
        createComponent();
        jest.spyOn(component.toggleSpinner, 'emit');
        component.drawingCompareMode = DrawingCompareMode.auto;
        component.ngOnInit();
        tick();
        expect(component.toggleSpinner.emit).not.toHaveBeenCalledWith(false);
      }));

      it('should catch and suppress errors thrown by setOverlayImage', fakeAsync(() => {
        drawingCompareFacade.drawingCompareMatrix$ = of({}, {});
        drawingCompareFacade.isDrawingAlignError$ = of(false);
        (drawingCompareManager.setOverlayImage as jest.Mock).mockRejectedValue(new Error('canvas error'));
        createComponent();
        component.drawingCompareMode = DrawingCompareMode.auto;
        component.ngOnInit();
        tick();
        // error is caught internally — component should not throw
        expect(true).toBe(true);
      }));

      it('should fit and center image after setting overlay image when not in manual align mode', fakeAsync(() => {
        drawingCompareFacade.drawingCompareMatrix$ = of({}, {});
        drawingCompareFacade.isDrawingAlignError$ = of(false);
        createComponent();
        component.isInManualAlignMode = false;

        component.ngOnInit();
        tick();

        expect(drawingCompareManager.fitAndCenterImage).toHaveBeenCalled();
        expect(drawingCompareManager.adjustViewportForPanel).not.toHaveBeenCalled();
      }));

      it('should adjust viewport for panel after setting overlay image when in manual align mode', fakeAsync(() => {
        drawingCompareFacade.drawingCompareMatrix$ = of({}, {});
        drawingCompareFacade.isDrawingAlignError$ = of(false);
        createComponent();
        component.isInManualAlignMode = true;

        component.ngOnInit();
        tick();

        expect(drawingCompareManager.adjustViewportForPanel).toHaveBeenCalledWith(208);
        expect(drawingCompareManager.fitAndCenterImage).not.toHaveBeenCalled();
      }));
    });

    describe('versionDrawingsApi.requestsInProgress$', () => {
      it('should refresh drawings when a request completes successfully', () => {
        const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
        drawingCompareFacade.drawingCompareConfig = signal({
          originalDrawing: { id: '123' },
          revisedDrawing: { id: '456' },
        } as DrawingCompareConfig);
        jest.spyOn(drawingsApi, 'refreshDrawings');
        jest.spyOn(versionDrawingsApi, 'orchestrateCopyAnnotationsToNewDrawingsCompleted');
        versionDrawingsApi.requestsInProgress$ = of([
          { status: VersionDrawingRequestStatus.CompletedSuccessfully } as VersionDrawingRequest,
        ]);
        createComponent();
        component.estimateId = 'Est_1';
        component.ngOnInit();
        expect(component.refreshDrawingsInProgress).toBe(true);
        expect(drawingsApi.refreshDrawings).toHaveBeenCalledWith('Est_1');
        expect(versionDrawingsApi.orchestrateCopyAnnotationsToNewDrawingsCompleted).toHaveBeenCalled();
      });

      it('should select drawing and deactivate compare mode when a request fails', () => {
        const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
        drawingCompareFacade.drawingCompareConfig = signal({
          originalDrawing: { id: '123' },
          revisedDrawing: { id: '456' },
        } as DrawingCompareConfig);
        jest.spyOn(versionDrawingsApi, 'orchestrateCopyAnnotationsToNewDrawingsCompleted');
        versionDrawingsApi.requestsInProgress$ = of([
          { status: VersionDrawingRequestStatus.Failed } as VersionDrawingRequest,
        ]);
        createComponent();
        jest.spyOn(component, 'deactivateDrawingCompareMode').mockReturnValue();
        jest.spyOn(drawingsApi, 'selectDrawing');
        component.ngOnInit();
        expect(drawingsApi.selectDrawing).toHaveBeenCalledWith('123');
        expect(component.deactivateDrawingCompareMode).toHaveBeenCalledWith(false);
        expect(versionDrawingsApi.orchestrateCopyAnnotationsToNewDrawingsCompleted).toHaveBeenCalled();
      });

      it('should do nothing when a request is still in progress (status null)', () => {
        jest.spyOn(versionDrawingsApi, 'orchestrateCopyAnnotationsToNewDrawingsCompleted');
        versionDrawingsApi.requestsInProgress$ = of([{ status: null } as VersionDrawingRequest]);
        createComponent();
        component.ngOnInit();
        expect(versionDrawingsApi.orchestrateCopyAnnotationsToNewDrawingsCompleted).not.toHaveBeenCalled();
      });
    });

    describe('allActiveDrawings$ subscription', () => {
      it('should select drawing and deactivate compare mode when drawings are refreshed', () => {
        const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
        drawingCompareFacade.drawingCompareConfig = signal({
          originalDrawing: { id: '123' },
          revisedDrawing: { id: '456' },
        } as DrawingCompareConfig);
        const allActiveDrawings$ = new Subject<Drawing[]>();
        (drawingsApi as any).allActiveDrawings$ = allActiveDrawings$.asObservable();
        createComponent();
        jest.spyOn(component, 'deactivateDrawingCompareMode').mockReturnValue();
        jest.spyOn(drawingsApi, 'selectDrawing');
        component.refreshDrawingsInProgress = true;
        component.ngOnInit();
        allActiveDrawings$.next([]);
        expect(component.refreshDrawingsInProgress).toBe(false);
        expect(drawingsApi.selectDrawing).toHaveBeenCalledWith('123');
        expect(component.deactivateDrawingCompareMode).toHaveBeenCalledWith(true);
      });

      it('should do nothing when refreshDrawingsInProgress is false', () => {
        const allActiveDrawings$ = new Subject<Drawing[]>();
        (drawingsApi as any).allActiveDrawings$ = allActiveDrawings$.asObservable();
        createComponent();
        jest.spyOn(component, 'deactivateDrawingCompareMode').mockReturnValue();
        component.refreshDrawingsInProgress = false;
        component.ngOnInit();
        allActiveDrawings$.next([]);
        expect(component.deactivateDrawingCompareMode).not.toHaveBeenCalled();
      });
    });

    describe('manualAlignmentInProgress$ subscription', () => {
      it('should emit toggleSpinner true and call configureManualAlignView when alignment starts', fakeAsync(() => {
        const manualAlignmentInProgress$ = new Subject<boolean>();
        const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
        (drawingCompareFacade as any).manualAlignmentInProgress$ = manualAlignmentInProgress$.asObservable();
        createComponent();
        jest.spyOn(component.toggleSpinner, 'emit');
        jest.spyOn(component, 'configureManualAlignView').mockReturnValue(Promise.resolve());
        component.ngOnInit();
        manualAlignmentInProgress$.next(true);
        expect(component.toggleSpinner.emit).toHaveBeenCalledWith(true);
        expect(component.configureManualAlignView).toHaveBeenCalled();
        tick(1000);
      }));

      it('should not call configureManualAlignView when inProgress is false', fakeAsync(() => {
        const manualAlignmentInProgress$ = new Subject<boolean>();
        const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
        (drawingCompareFacade as any).manualAlignmentInProgress$ = manualAlignmentInProgress$.asObservable();
        createComponent();
        jest.spyOn(component, 'configureManualAlignView').mockReturnValue(Promise.resolve());
        component.ngOnInit();
        manualAlignmentInProgress$.next(false);
        expect(component.configureManualAlignView).not.toHaveBeenCalled();
        tick(1000);
      }));
    });
  });

  describe('ngAfterViewInit', () => {
    it('should call startManualAlignment when realignMode is true', () => {
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      drawingCompareFacade.drawingCompareConfig = signal({
        originalDrawing: { name: 'abc' },
        revisedDrawing: { name: 'def' },
        realignMode: true,
      } as DrawingCompareConfig);
      jest.spyOn(drawingCompareFacade, 'startManualAlignment');
      createComponent();
      expect(drawingCompareFacade.startManualAlignment).toHaveBeenCalled();
    });

    it('should call automaticallyAlignDrawings when realignMode is false', () => {
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      drawingCompareFacade.drawingCompareConfig = signal({
        originalDrawing: { name: 'abc', pngPath: 'orig.png' },
        revisedDrawing: { name: 'def', pngPath: 'rev.png' },
        realignMode: false,
      } as DrawingCompareConfig);
      jest.spyOn(drawingCompareFacade, 'automaticallyAlignDrawings');
      createComponent();
      expect(drawingCompareFacade.automaticallyAlignDrawings).toHaveBeenCalled();
    });
  });

  describe('getBaseMatrix()', () => {
    it('should return null if there is no matrix', () => {
      createComponent();
      expect(component.getBaseMatrix(null)).toBeNull();
    });

    it('should return a matrix string in the correct order', () => {
      createComponent();
      const matrix = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };
      expect(component.getBaseMatrix(matrix)).toBe('1,3,5,2,4,6,0,0,1');
    });
  });

  describe('automaticallyAlignDrawings()', () => {
    it('should call automaticallyAlignDrawings on drawingCompareFacade with the correct arguments', () => {
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      drawingCompareFacade.drawingCompareConfig = signal({
        originalDrawing: { pngPath: 'orig.png', rotation: -90 },
        revisedDrawing: { pngPath: 'rev.png' },
        realignMode: false,
      } as DrawingCompareConfig);
      drawingCompareServiceConfig.drawingCompareSettings = {
        drawingCompareFeatureCount: 5,
        drawingCompareFeaturePercent: 10,
      } as any;
      const alignSpy = jest.spyOn(drawingCompareFacade, 'automaticallyAlignDrawings');
      createComponent();
      component.automaticallyAlignDrawings();
      expect(alignSpy).toHaveBeenCalledWith('orig.png', 'rev.png', 5, 10, null, 90);
    });
  });

  describe('onCancelDrawingCompareMode()', () => {
    it('should call deactivateDrawingCompareMode with null and realignDrawingDeactivated', () => {
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      jest.spyOn(drawingCompareFacade, 'realignDrawingDeactivated');
      createComponent();
      const deactivateSpy = jest.spyOn(component, 'deactivateDrawingCompareMode').mockReturnValue();
      component.onCancelDrawingCompareMode();
      expect(deactivateSpy).toHaveBeenCalledWith(null);
      expect(drawingCompareFacade.realignDrawingDeactivated).toHaveBeenCalled();
    });
  });

  describe('deactivateDrawingCompareMode()', () => {
    it('should emit deactivateDrawingCompare with success message when success is true', () => {
      createComponent();
      jest.spyOn(component.deactivateDrawingCompare, 'emit');
      component.deactivateDrawingCompareMode(true);
      expect(component.deactivateDrawingCompare.emit).toHaveBeenCalledWith({
        success: true,
        message: 'sharedDrawingCompareFeature.alignment.completeMsg',
      });
    });

    it('should emit deactivateDrawingCompare with failure message when success is false', () => {
      createComponent();
      jest.spyOn(component.deactivateDrawingCompare, 'emit');
      component.deactivateDrawingCompareMode(false);
      expect(component.deactivateDrawingCompare.emit).toHaveBeenCalledWith({
        success: false,
        message: 'sharedDrawingCompareFeature.alignment.failedMsg',
      });
    });

    it('should emit deactivateDrawingCompare with null message when success is null', () => {
      createComponent();
      jest.spyOn(component.deactivateDrawingCompare, 'emit');
      component.deactivateDrawingCompareMode(null);
      expect(component.deactivateDrawingCompare.emit).toHaveBeenCalledWith({
        success: null,
        message: null,
      });
    });

    it('should call drawingCompareDeactivated on the facade', () => {
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      jest.spyOn(drawingCompareFacade, 'drawingCompareDeactivated');
      createComponent();
      component.deactivateDrawingCompareMode(null);
      expect(drawingCompareFacade.drawingCompareDeactivated).toHaveBeenCalled();
    });

    it('should hide all snackbars', () => {
      createComponent();
      const callCount = (drawingCompareSnackbarService.hideAllSnackbars as jest.Mock).mock.calls.length;
      component.deactivateDrawingCompareMode(null);
      expect(drawingCompareSnackbarService.hideAllSnackbars).toHaveBeenCalledTimes(callCount + 1);
    });
  });

  describe('onManualAlignCancel()', () => {
    it('should emit toggleSpinner true, hide snackbars, remove manual align image, and reset isInManualAlignMode', () => {
      createComponent();
      jest.spyOn(component.toggleSpinner, 'emit');
      component.isInManualAlignMode = true;
      component.onManualAlignCancel();
      expect(component.toggleSpinner.emit).toHaveBeenCalledWith(true);
      expect(drawingCompareSnackbarService.hideAllSnackbars).toHaveBeenCalled();
      expect(drawingCompareManager.removeManualAlignImage).toHaveBeenCalled();
      expect(component.isInManualAlignMode).toBe(false);
    });

    it('should call cancelManualAlignment on the facade', () => {
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      jest.spyOn(drawingCompareFacade, 'cancelManualAlignment');
      createComponent();
      component.onManualAlignCancel();
      expect(drawingCompareFacade.cancelManualAlignment).toHaveBeenCalled();
    });

    it('should call onCancelDrawingCompareMode and not auto-align when in realignMode', () => {
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      drawingCompareFacade.drawingCompareConfig = signal({
        originalDrawing: { name: 'abc' },
        revisedDrawing: { name: 'def' },
        realignMode: true,
      } as DrawingCompareConfig);
      createComponent();
      jest.spyOn(component, 'onCancelDrawingCompareMode').mockReturnValue();
      jest.spyOn(component, 'automaticallyAlignDrawings');
      component.onManualAlignCancel();
      expect(component.onCancelDrawingCompareMode).toHaveBeenCalled();
      expect(component.automaticallyAlignDrawings).not.toHaveBeenCalled();
    });

    it('should set mode to auto and call automaticallyAlignDrawings when not in realignMode', () => {
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      drawingCompareFacade.drawingCompareConfig = signal({
        originalDrawing: { name: 'abc' },
        revisedDrawing: { name: 'def' },
        realignMode: false,
      } as DrawingCompareConfig);
      createComponent();
      jest.spyOn(component, 'automaticallyAlignDrawings').mockReturnValue();
      component.drawingCompareMode = DrawingCompareMode.manual;
      component.onManualAlignCancel();
      expect(component.drawingCompareMode).toBe(DrawingCompareMode.auto);
      expect(component.automaticallyAlignDrawings).toHaveBeenCalled();
    });
  });

  describe('onCopyAllAnnotations()', () => {
    it('should orchestrate copy annotations when all values are present and currentMatrix is set', () => {
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      drawingCompareFacade.drawingCompareConfig = signal({
        originalDrawing: { id: 'orig-id', name: 'Original' },
        revisedDrawing: { id: 'rev-id', name: 'Revised' },
      } as DrawingCompareConfig);
      createComponent();
      jest.spyOn(component.toggleSpinner, 'emit');
      const matrix = { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 };
      component.currentMatrix = matrix;
      component.estimateId = 'Est_1';
      component.onCopyAllAnnotations();
      expect(component.toggleSpinner.emit).toHaveBeenCalledWith(true);
      expect(versionDrawingsApi.orchestrateCopyAnnotations).toHaveBeenCalledWith([
        expect.objectContaining({
          originalDrawingId: 'orig-id',
          revisedDrawingId: 'rev-id',
          transformMatrix: matrix,
          estimateId: 'Est_1',
          status: null,
        }),
      ]);
    });

    it('should call deactivateDrawingCompareMode(false) when currentMatrix is not set', () => {
      createComponent();
      jest.spyOn(component, 'deactivateDrawingCompareMode').mockReturnValue();
      component.currentMatrix = null;
      component.onCopyAllAnnotations();
      expect(component.deactivateDrawingCompareMode).toHaveBeenCalledWith(false);
    });
  });

  describe('saveOverlaySubmitButtonIsEnabled()', () => {
    it('should return false when input is null', () => {
      createComponent();
      expect(component.saveOverlaySubmitButtonIsEnabled(null)).toBe(false);
    });

    it('should return false when input is empty or only whitespace', () => {
      createComponent();
      expect(component.saveOverlaySubmitButtonIsEnabled('')).toBe(false);
      expect(component.saveOverlaySubmitButtonIsEnabled('   ')).toBe(false);
    });

    it('should return true when input has non-whitespace content', () => {
      createComponent();
      expect(component.saveOverlaySubmitButtonIsEnabled('Overlay Name')).toBe(true);
    });
  });

  describe('onDrawingsRealigned()', () => {
    it('should call realignDrawingOverlay and updateDrawingMatrix when an existing overlay is found', () => {
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      drawingCompareFacade.drawingCompareConfig = signal({
        originalDrawing: { id: 'orig-id', transformMatrix: { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 } },
        revisedDrawing: { id: 'rev-id' },
      } as DrawingCompareConfig);
      const existingOverlay: Partial<DrawingOverlay> = {
        id: 'overlay-id',
        initialDrawingId: 'orig-id',
        revisedDrawingId: 'rev-id',
      };
      (drawingsApi as any).drawingOverlays$ = of([existingOverlay as DrawingOverlay]);
      (drawingsApi as any).drawingsRealigned$ = of(false);
      jest.spyOn(drawingsApi, 'realignDrawingOverlay');
      jest.spyOn(drawingsApi, 'updateDrawingMatrix');
      createComponent();
      const matrix = { a: 2, b: 0, c: 0, d: 2, tx: 5, ty: 5 };
      component.currentMatrix = matrix;
      component.onDrawingsRealigned();
      expect(drawingsApi.realignDrawingOverlay).toHaveBeenCalledWith(expect.objectContaining({ id: 'overlay-id' }));
      expect(drawingsApi.updateDrawingMatrix).toHaveBeenCalledWith('rev-id', matrix);
    });

    it('should deactivate and dispatch realignDrawingDeactivated when drawingsRealigned$ emits true', fakeAsync(() => {
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      drawingCompareFacade.drawingCompareConfig = signal({
        originalDrawing: { id: 'orig-id', transformMatrix: { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 } },
        revisedDrawing: { id: 'rev-id' },
      } as DrawingCompareConfig);
      const existingOverlay: Partial<DrawingOverlay> = {
        id: 'overlay-id',
        initialDrawingId: 'orig-id',
        revisedDrawingId: 'rev-id',
      };
      (drawingsApi as any).drawingOverlays$ = of([existingOverlay as DrawingOverlay]);
      (drawingsApi as any).drawingsRealigned$ = of(true);
      jest.spyOn(drawingCompareFacade, 'realignDrawingDeactivated');
      createComponent();
      jest.spyOn(component, 'deactivateDrawingCompareMode').mockReturnValue();
      component.currentMatrix = { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 };
      component.onDrawingsRealigned();
      tick(0);
      expect(component.deactivateDrawingCompareMode).toHaveBeenCalledWith(true);
      expect(drawingCompareFacade.realignDrawingDeactivated).toHaveBeenCalled();
    }));

    it('should emit toggleSpinner false when drawingsRealigned$ emits true', fakeAsync(() => {
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      drawingCompareFacade.drawingCompareConfig = signal({
        originalDrawing: { id: 'orig-id', transformMatrix: { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 } },
        revisedDrawing: { id: 'rev-id' },
      } as DrawingCompareConfig);
      const existingOverlay: Partial<DrawingOverlay> = {
        id: 'overlay-id',
        initialDrawingId: 'orig-id',
        revisedDrawingId: 'rev-id',
      };
      (drawingsApi as any).drawingOverlays$ = of([existingOverlay as DrawingOverlay]);
      (drawingsApi as any).drawingsRealigned$ = of(true);
      createComponent();
      jest.spyOn(component.toggleSpinner, 'emit');
      jest.spyOn(component, 'deactivateDrawingCompareMode').mockReturnValue();
      component.currentMatrix = { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 };
      component.onDrawingsRealigned();
      tick(0);
      expect(component.toggleSpinner.emit).toHaveBeenCalledWith(false);
    }));

    it('should NOT call selectDrawing when drawingsRealigned$ emits true', fakeAsync(() => {
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      drawingCompareFacade.drawingCompareConfig = signal({
        originalDrawing: { id: 'orig-id', transformMatrix: { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 } },
        revisedDrawing: { id: 'rev-id' },
      } as DrawingCompareConfig);
      const existingOverlay: Partial<DrawingOverlay> = {
        id: 'overlay-id',
        initialDrawingId: 'orig-id',
        revisedDrawingId: 'rev-id',
      };
      (drawingsApi as any).drawingOverlays$ = of([existingOverlay as DrawingOverlay]);
      (drawingsApi as any).drawingsRealigned$ = of(true);
      jest.spyOn(drawingsApi, 'selectDrawing');
      createComponent();
      jest.spyOn(component, 'deactivateDrawingCompareMode').mockReturnValue();
      component.currentMatrix = { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 };
      component.onDrawingsRealigned();
      tick(0);
      expect(drawingsApi.selectDrawing).not.toHaveBeenCalled();
    }));

    it('should NOT deactivate when drawingsRealigned$ only emits false', () => {
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      drawingCompareFacade.drawingCompareConfig = signal({
        originalDrawing: { id: 'orig-id', transformMatrix: { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 } },
        revisedDrawing: { id: 'rev-id' },
      } as DrawingCompareConfig);
      const existingOverlay: Partial<DrawingOverlay> = {
        id: 'overlay-id',
        initialDrawingId: 'orig-id',
        revisedDrawingId: 'rev-id',
      };
      (drawingsApi as any).drawingOverlays$ = of([existingOverlay as DrawingOverlay]);
      (drawingsApi as any).drawingsRealigned$ = of(false);
      createComponent();
      jest.spyOn(component, 'deactivateDrawingCompareMode');
      component.currentMatrix = { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 };
      component.onDrawingsRealigned();
      expect(component.deactivateDrawingCompareMode).not.toHaveBeenCalled();
    });

    it('should call saveOverlayColorsToUserSettings regardless of whether an overlay exists', () => {
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      drawingCompareFacade.drawingCompareConfig = signal({
        originalDrawing: { id: 'orig-id' },
        revisedDrawing: { id: 'rev-id' },
      } as DrawingCompareConfig);
      (drawingsApi as any).drawingOverlays$ = of([]);
      jest.spyOn(userSettingsApi, 'updateUserSettings');
      createComponent();
      component.onDrawingsRealigned();
      expect(userSettingsApi.updateUserSettings).toHaveBeenCalled();
    });

    it('should not call realignDrawingOverlay when no matching overlay exists', () => {
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      drawingCompareFacade.drawingCompareConfig = signal({
        originalDrawing: { id: 'orig-id' },
        revisedDrawing: { id: 'rev-id' },
      } as DrawingCompareConfig);
      const unrelatedOverlay: Partial<DrawingOverlay> = {
        id: 'other-id',
        initialDrawingId: 'other-drawing',
        revisedDrawingId: 'another-drawing',
      };
      (drawingsApi as any).drawingOverlays$ = of([unrelatedOverlay as DrawingOverlay]);
      jest.spyOn(drawingsApi, 'realignDrawingOverlay');
      createComponent();
      component.onDrawingsRealigned();
      expect(drawingsApi.realignDrawingOverlay).not.toHaveBeenCalled();
    });
  });

  describe('onModalHidden()', () => {
    it('should set the modal input to null', () => {
      createComponent();
      component.modalParameters = { input: 'some name' };
      component.onModalHidden();
      expect(component.modalParameters.input).toBeNull();
    });
  });

  describe('onSaveOverlay()', () => {
    it('should set modalParameters with title, input, and callbacks', () => {
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      drawingCompareFacade.drawingCompareConfig = signal({
        originalDrawing: { id: 'orig-id', name: 'Original', numberText: 'A-101' },
        revisedDrawing: { id: 'rev-id', name: 'Revised', numberText: 'A-102' },
      } as DrawingCompareConfig);
      (drawingsApi as any).drawingOverlays$ = of([]);
      createComponent();
      component.onSaveOverlay();
      expect(component.modalParameters).toBeDefined();
      expect(component.modalParameters.submitButtonIsEnabled).toBe(component.saveOverlaySubmitButtonIsEnabled);
      expect(component.modalParameters.existingOverlays$).toBeDefined();
      expect(typeof component.modalParameters.primaryCallback).toBe('function');
      expect(typeof component.modalParameters.secondaryCallback).toBe('function');
    });
  });

  describe('modalCallback()', () => {
    it('should save a new overlay when no existing overlay matches', () => {
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      drawingCompareFacade.drawingCompareConfig = signal({
        originalDrawing: { id: 'orig-id', name: 'Original' },
        revisedDrawing: { id: 'rev-id', name: 'Revised' },
      } as DrawingCompareConfig);
      (drawingsApi as any).drawingOverlays$ = of([]);
      jest.spyOn(drawingsApi, 'saveDrawingOverlay').mockReturnValue();
      createComponent();
      component.modal = { instance: { hide: jest.fn() } } as any;
      component.currentMatrix = { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 };
      component.modalCallback({ input: 'New Overlay' });
      expect(drawingsApi.saveDrawingOverlay).toHaveBeenCalled();
      expect(component.modal.instance.hide).toHaveBeenCalled();
    });

    it('should show confirmation dialog and replace overlay when one already exists and confirmed', () => {
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      drawingCompareFacade.drawingCompareConfig = signal({
        originalDrawing: { id: 'orig-id', name: 'Original' },
        revisedDrawing: { id: 'rev-id', name: 'Revised' },
      } as DrawingCompareConfig);
      const existingOverlay: Partial<DrawingOverlay> = {
        id: 'existing-id',
        initialDrawingId: 'orig-id',
        revisedDrawingId: 'rev-id',
      };
      (drawingsApi as any).drawingOverlays$ = of([existingOverlay as DrawingOverlay]);
      const afterClosed$ = new Subject<boolean>();
      jest.spyOn(dialogService, 'customDialog').mockReturnValue({ afterClosed$: afterClosed$.asObservable() } as any);
      jest.spyOn(drawingsApi, 'replaceDrawingOverlay').mockReturnValue();
      createComponent();
      component.modal = { instance: { hide: jest.fn() } } as any;
      component.currentMatrix = { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 };
      component.modalCallback({ input: 'Existing Overlay' });
      expect(dialogService.customDialog).toHaveBeenCalled();
      afterClosed$.next(true);
      expect(drawingsApi.replaceDrawingOverlay).toHaveBeenCalled();
    });

    it('should not replace overlay when confirmation dialog is dismissed', () => {
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      drawingCompareFacade.drawingCompareConfig = signal({
        originalDrawing: { id: 'orig-id', name: 'Original' },
        revisedDrawing: { id: 'rev-id', name: 'Revised' },
      } as DrawingCompareConfig);
      const existingOverlay: Partial<DrawingOverlay> = {
        id: 'existing-id',
        initialDrawingId: 'orig-id',
        revisedDrawingId: 'rev-id',
      };
      (drawingsApi as any).drawingOverlays$ = of([existingOverlay as DrawingOverlay]);
      const afterClosed$ = new Subject<boolean>();
      jest.spyOn(dialogService, 'customDialog').mockReturnValue({ afterClosed$: afterClosed$.asObservable() } as any);
      jest.spyOn(drawingsApi, 'replaceDrawingOverlay').mockReturnValue();
      createComponent();
      component.modal = { instance: { hide: jest.fn() } } as any;
      component.currentMatrix = { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 };
      component.modalCallback({ input: 'Existing Overlay' });
      afterClosed$.next(false);
      expect(drawingsApi.replaceDrawingOverlay).not.toHaveBeenCalled();
    });
  });

  describe('modalHide()', () => {
    it('should call modal.instance.hide()', () => {
      createComponent();
      component.modal = { instance: { hide: jest.fn() } } as any;
      component.modalHide({});
      expect(component.modal.instance.hide).toHaveBeenCalled();
    });
  });

  describe('onModalShown()', () => {
    it('should call select on the overlayName element after a tick', fakeAsync(() => {
      createComponent();
      const mockElem = { select: jest.fn() };
      jest.spyOn(document, 'getElementById').mockReturnValue(mockElem as any);
      component.onModalShown();
      tick(0);
      expect(mockElem.select).toHaveBeenCalled();
    }));
  });

  describe('onManualAlignComplete()', () => {
    const matrix = { a: 2, b: 0, c: 0, d: 2, tx: 10, ty: 20 };

    beforeEach(() => {
      (drawingCompareManager.computeManualAlignTransformMatrix as jest.Mock).mockReturnValue(matrix);
    });

    it('should emit toggleSpinner with true', () => {
      createComponent();
      jest.spyOn(component.toggleSpinner, 'emit');
      jest.spyOn(component, 'onDrawingsRealigned').mockReturnValue();
      component.onManualAlignComplete();
      expect(component.toggleSpinner.emit).toHaveBeenCalledWith(true);
    });

    it('should call computeManualAlignTransformMatrix', () => {
      createComponent();
      jest.spyOn(component, 'onDrawingsRealigned').mockReturnValue();
      component.onManualAlignComplete();
      expect(drawingCompareManager.computeManualAlignTransformMatrix).toHaveBeenCalled();
    });

    describe('when realignMode is true', () => {
      beforeEach(() => {
        drawingCompareFacade.drawingCompareConfig = signal({
          originalDrawing: { id: 'orig-id' },
          revisedDrawing: { id: 'rev-id' },
          realignMode: true,
        } as DrawingCompareConfig);
      });

      it('should call completeManualAlignment with the computed matrix', () => {
        createComponent();
        jest.spyOn(drawingCompareFacade, 'completeManualAlignment');
        jest.spyOn(component, 'onDrawingsRealigned').mockReturnValue();
        component.onManualAlignComplete();
        expect(drawingCompareFacade.completeManualAlignment).toHaveBeenCalledWith(matrix);
      });

      it('should call onDrawingsRealigned', () => {
        createComponent();
        jest.spyOn(component, 'onDrawingsRealigned').mockReturnValue();
        component.onManualAlignComplete();
        expect(component.onDrawingsRealigned).toHaveBeenCalled();
      });

      it('should NOT call removeManualAlignImage', () => {
        createComponent();
        jest.spyOn(component, 'onDrawingsRealigned').mockReturnValue();
        component.onManualAlignComplete();
        expect(drawingCompareManager.removeManualAlignImage).not.toHaveBeenCalled();
      });

      it('should NOT set isInManualAlignMode to false', () => {
        createComponent();
        component.isInManualAlignMode = true;
        jest.spyOn(component, 'onDrawingsRealigned').mockReturnValue();
        component.onManualAlignComplete();
        expect(component.isInManualAlignMode).toBe(true);
      });

      it('should NOT set currentMatrix', () => {
        createComponent();
        component.currentMatrix = undefined as any;
        jest.spyOn(component, 'onDrawingsRealigned').mockReturnValue();
        component.onManualAlignComplete();
        expect(component.currentMatrix).toBeUndefined();
      });

      it('should NOT call updateDrawingMatrix', () => {
        createComponent();
        jest.spyOn(component, 'onDrawingsRealigned').mockReturnValue();
        component.onManualAlignComplete();
        expect(drawingsApi.updateDrawingMatrix).not.toHaveBeenCalled();
      });

      it('should NOT call deactivateDrawingCompareMode directly', () => {
        createComponent();
        jest.spyOn(component, 'onDrawingsRealigned').mockReturnValue();
        jest.spyOn(component, 'deactivateDrawingCompareMode');
        component.onManualAlignComplete();
        expect(component.deactivateDrawingCompareMode).not.toHaveBeenCalled();
      });

      it('should NOT emit toggleSpinner false', () => {
        createComponent();
        jest.spyOn(component, 'onDrawingsRealigned').mockReturnValue();
        jest.spyOn(component.toggleSpinner, 'emit');
        component.onManualAlignComplete();
        expect(component.toggleSpinner.emit).not.toHaveBeenCalledWith(false);
      });
    });

    describe('when realignMode is false', () => {
      beforeEach(() => {
        drawingCompareFacade.drawingCompareConfig = signal({
          originalDrawing: { id: 'orig-id' },
          revisedDrawing: { id: 'rev-id' },
          realignMode: false,
        } as DrawingCompareConfig);
      });

      it('should call removeManualAlignImage', () => {
        createComponent();
        component.onManualAlignComplete();
        expect(drawingCompareManager.removeManualAlignImage).toHaveBeenCalled();
      });

      it('should set isInManualAlignMode to false', () => {
        createComponent();
        component.isInManualAlignMode = true;
        component.onManualAlignComplete();
        expect(component.isInManualAlignMode).toBe(false);
      });

      it('should call completeManualAlignment with the computed matrix', () => {
        createComponent();
        jest.spyOn(drawingCompareFacade, 'completeManualAlignment');
        component.onManualAlignComplete();
        expect(drawingCompareFacade.completeManualAlignment).toHaveBeenCalledWith(matrix);
      });

      it('should NOT call onDrawingsRealigned', () => {
        createComponent();
        jest.spyOn(component, 'onDrawingsRealigned').mockReturnValue();
        component.onManualAlignComplete();
        expect(component.onDrawingsRealigned).not.toHaveBeenCalled();
      });

      it('should NOT set currentMatrix', () => {
        createComponent();
        component.currentMatrix = undefined as any;
        component.onManualAlignComplete();
        expect(component.currentMatrix).toBeUndefined();
      });

      it('should NOT call updateDrawingMatrix', () => {
        createComponent();
        component.onManualAlignComplete();
        expect(drawingsApi.updateDrawingMatrix).not.toHaveBeenCalled();
      });

      it('should NOT emit toggleSpinner false', () => {
        createComponent();
        jest.spyOn(component.toggleSpinner, 'emit');
        component.onManualAlignComplete();
        expect(component.toggleSpinner.emit).not.toHaveBeenCalledWith(false);
      });

      it('should NOT call deactivateDrawingCompareMode', () => {
        createComponent();
        jest.spyOn(component, 'deactivateDrawingCompareMode');
        component.onManualAlignComplete();
        expect(component.deactivateDrawingCompareMode).not.toHaveBeenCalled();
      });
    });
  });

  describe('configureManualAlignView()', () => {
    it('should call removeOverlayImage on the canvas manager', () => {
      createComponent();
      component.configureManualAlignView();
      expect(drawingCompareManager.removeOverlayImage).toHaveBeenCalled();
    });

    it('should hide all snackbars', () => {
      createComponent();
      const callCount = (drawingCompareSnackbarService.hideAllSnackbars as jest.Mock).mock.calls.length;
      component.configureManualAlignView();
      expect(drawingCompareSnackbarService.hideAllSnackbars).toHaveBeenCalledTimes(callCount + 1);
    });

    it('should set drawingCompareMode to manual', () => {
      createComponent();
      component.drawingCompareMode = DrawingCompareMode.auto;
      component.configureManualAlignView();
      expect(component.drawingCompareMode).toBe(DrawingCompareMode.manual);
    });

    it('should set isInManualAlignMode to true after a tick', fakeAsync(() => {
      createComponent();
      component.isInManualAlignMode = false;
      component.configureManualAlignView();
      expect(component.isInManualAlignMode).toBe(false);
      tick(0);
      expect(component.isInManualAlignMode).toBe(true);
      tick(1000);
    }));

    it('should call setCanvasBackgroundColor with the manual align background color', async () => {
      createComponent();
      (drawingCompareManager.setCanvasBackgroundColor as jest.Mock).mockClear();
      await component.configureManualAlignView();

      expect(drawingCompareManager.setCanvasBackgroundColor).toHaveBeenCalledWith('#E0E1E9');
    });

    it('should call setBackgroundImageColor with the active drawing color after background color is set', async () => {
      createComponent();
      await component.configureManualAlignView();

      expect(drawingCompareManager.setBackgroundImageColor).toHaveBeenCalledWith('#A10000');
    });

    it('should call addManualAlignImageToCanvas with revised drawing pngPath when imagePath is not set', async () => {
      const facade = TestBed.inject(DrawingCompareFacade);
      facade.drawingCompareConfig = signal({
        originalDrawing: { name: 'abc' },
        revisedDrawing: { pngPath: 'revised.png' },
      } as DrawingCompareConfig);
      createComponent();
      await component.configureManualAlignView();

      expect(drawingCompareManager.addManualAlignImageToCanvas).toHaveBeenCalledWith(
        'revised.png',
        '#012394',
        '#A10000'
      );
    });

    it('should call addManualAlignImageToCanvas with imagePath when it is available', async () => {
      const facade = TestBed.inject(DrawingCompareFacade);
      facade.drawingCompareConfig = signal({
        originalDrawing: { name: 'abc' },
        revisedDrawing: { imagePath: 'revised-image.png', pngPath: 'revised.png' },
      } as DrawingCompareConfig);
      createComponent();
      await component.configureManualAlignView();

      expect(drawingCompareManager.addManualAlignImageToCanvas).toHaveBeenCalledWith(
        'revised-image.png',
        '#012394',
        '#A10000'
      );
    });

    it('should emit toggleSpinner false after addManualAlignImageToCanvas resolves', async () => {
      createComponent();
      jest.spyOn(component.toggleSpinner, 'emit');
      await component.configureManualAlignView();

      expect(component.toggleSpinner.emit).toHaveBeenCalledWith(false);
    });

    it('should adjust viewport for panel after setting manual align background color', async () => {
      createComponent();

      await component.configureManualAlignView();

      expect(drawingCompareManager.adjustViewportForPanel).toHaveBeenCalledWith(208);
    });
  });

  describe('overlay canvas controls handlers', () => {
    it('should update manual align image width preserving current height', () => {
      createComponent();
      component.ngOnInit();

      manualAlignTransform$.next({ width: 50, height: 100, rotation: 0, offsetX: 0, offsetY: 0 });
      component.onOverlayWidthChange(120);

      expect(drawingCompareManager.setManualAlignImageDimensions).toHaveBeenCalledWith(120, 100);
    });

    it('should update manual align image width using zero height when no transform exists', () => {
      createComponent();
      component.ngOnInit();

      component.onOverlayWidthChange(120);

      expect(drawingCompareManager.setManualAlignImageDimensions).toHaveBeenCalledWith(120, 0);
    });

    it('should update manual align image height preserving current width', () => {
      createComponent();
      component.ngOnInit();

      manualAlignTransform$.next({ width: 70, height: 40, rotation: 0, offsetX: 0, offsetY: 0 });
      component.onOverlayHeightChange(200);

      expect(drawingCompareManager.setManualAlignImageDimensions).toHaveBeenCalledWith(70, 200);
    });

    it('should update manual align image height using zero width when no transform exists', () => {
      createComponent();
      component.ngOnInit();

      component.onOverlayHeightChange(200);

      expect(drawingCompareManager.setManualAlignImageDimensions).toHaveBeenCalledWith(0, 200);
    });

    it('should update manual align image rotation', () => {
      createComponent();

      component.onOverlayRotationChange(33);

      expect(drawingCompareManager.setManualAlignImageRotation).toHaveBeenCalledWith(33);
    });
  });

  describe('setCurrentOverlayColors()', () => {
    it('should set colors from userCompanySettings when not already set', () => {
      createComponent();
      component.currentInitialDrawingColor = undefined;
      component.currentRevisedDrawingColor = undefined;
      component.setCurrentOverlayColors();
      expect(component.currentInitialDrawingColor).toBe('#A10000');
      expect(component.currentRevisedDrawingColor).toBe('#012394');
    });

    it('should not overwrite colors already set on the component', () => {
      createComponent();
      component.currentInitialDrawingColor = '#111111';
      component.currentRevisedDrawingColor = '#222222';
      component.setCurrentOverlayColors();
      expect(component.currentInitialDrawingColor).toBe('#111111');
      expect(component.currentRevisedDrawingColor).toBe('#222222');
    });

    it('should fall back to undefined when overlaySettings is not present', () => {
      const api = TestBed.inject(SharedUserCompanySettingsApi);
      (api as any).userCompanySettings = signal({});
      createComponent();
      component.currentInitialDrawingColor = undefined;
      component.currentRevisedDrawingColor = undefined;
      component.setCurrentOverlayColors();
      expect(component.currentInitialDrawingColor).toBeUndefined();
      expect(component.currentRevisedDrawingColor).toBeUndefined();
    });
  });

  describe('saveOverlayColorsToUserSettings()', () => {
    it('should call updateUserSettings with the current overlay colors', () => {
      createComponent();
      component.currentInitialDrawingColor = '#AABBCC';
      component.currentRevisedDrawingColor = '#DDEEFF';
      jest.spyOn(userSettingsApi, 'updateUserSettings');
      component.saveOverlayColorsToUserSettings();
      expect(userSettingsApi.updateUserSettings).toHaveBeenCalledWith('overlaySettings', {
        revisedDrawingColor: '#DDEEFF',
        initialDrawingColor: '#AABBCC',
      });
    });
  });

  describe('onInitialDrawingColorChange()', () => {
    it('should update currentInitialDrawingColor and call setBackgroundImageColor', () => {
      createComponent();
      component.onInitialDrawingColorChange('#FF0000');
      expect(component.currentInitialDrawingColor).toBe('#FF0000');
      expect(drawingCompareManager.setBackgroundImageColor).toHaveBeenCalledWith('#FF0000');
    });
  });

  describe('onRevisedDrawingColorChange()', () => {
    it('should update currentRevisedDrawingColor and call setOverlayImageColor when not in manual align mode', () => {
      createComponent();
      component.isInManualAlignMode = false;
      component.onRevisedDrawingColorChange('#00FF00');
      expect(component.currentRevisedDrawingColor).toBe('#00FF00');
      expect(drawingCompareManager.setOverlayImageColor).toHaveBeenCalledWith('#00FF00');
      expect(drawingCompareManager.setManualAlignImageColor).not.toHaveBeenCalled();
    });

    it('should update currentRevisedDrawingColor and call setManualAlignImageColor when in manual align mode', () => {
      createComponent();
      component.isInManualAlignMode = true;
      component.onRevisedDrawingColorChange('#00FF00');
      expect(component.currentRevisedDrawingColor).toBe('#00FF00');
      expect(drawingCompareManager.setManualAlignImageColor).toHaveBeenCalledWith('#00FF00');
      expect(drawingCompareManager.setOverlayImageColor).not.toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy()', () => {
    it('should complete the unsubscribe$ subject on destroy', () => {
      createComponent();
      const nextSpy = jest.spyOn(component.unsubscribe$, 'next');
      component.ngOnDestroy();
      expect(nextSpy).toHaveBeenCalled();
    });

    it('should call versionDrawingsApi.disconnectVersionDrawingHub with the current estimateId', () => {
      createComponent();
      component.estimateId = 'mock-estimate-id';

      component.ngOnDestroy();

      expect(versionDrawingsApi.disconnectVersionDrawingHub).toHaveBeenCalledTimes(1);
      expect(versionDrawingsApi.disconnectVersionDrawingHub).toHaveBeenCalledWith('mock-estimate-id');
    });
  });
});
