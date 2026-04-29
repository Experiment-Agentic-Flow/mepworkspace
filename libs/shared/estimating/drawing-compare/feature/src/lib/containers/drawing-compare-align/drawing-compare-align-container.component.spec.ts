import { provideZoneChangeDetection, signal, WritableSignal } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { DrawingCompareServiceConfig } from '@hcworkspace/shared/estimating/drawing-compare/data-access';
import { DrawingCompareConfig, DrawingCompareMode } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingCompareFacade } from '@hcworkspace/shared/estimating/drawing-compare/data-access';
import { DrawingCompareContextType } from '@hcworkspace/shared/estimating/drawing-compare/model';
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
import { CancelRunData, SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import {
  CanvasComponent,
  CanvasLayoutComponent,
  CanvasNavigationToolbarComponent,
  GraphicalTakeoffKeyboardShortcutConfig,
  KeyboardShortcutData,
  KeyboardShortcutsComponent,
} from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { ManualDrawingAlignTool, MiscFabricGroupType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { CompareDrawingsToolbarComponent } from '../../components/compare-drawings-toolbar/compare-drawings-toolbar.component';
import { DrawingCompareSnackbarService } from '../../services/drawing-compare-snackbar-service';
import { DrawingCompareAlignContainerComponent } from './drawing-compare-align-container.component';

function spyOnAllFunctions(obj: any) {
  for (const key in obj) {
    if (typeof obj[key] === 'function') {
      jest.spyOn(obj, key);
    }
  }
}

describe('DrawingCompareAlignContainerComponent ', () => {
  let component: DrawingCompareAlignContainerComponent;
  let fixture: ComponentFixture<DrawingCompareAlignContainerComponent>;
  let resetMatrixSpy;
  let drawingCompareSnackbarService: DrawingCompareSnackbarService;
  let drawingCompareServiceConfig: DrawingCompareServiceConfig;
  let annotationsFacade: AnnotationsFacade;
  let canvasManager: CanvasManager;
  let dialogService: MepDialogService;
  let drawingsApi: DrawingsApi;
  let estimatesApi: EstimatesApiService;
  let keyboardShortcutConfig: GraphicalTakeoffKeyboardShortcutConfig;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let versionDrawingsApi: VersionDrawingsApi;
  let drawingCompareFacade: DrawingCompareFacade;

  beforeEach(async () => {
    canvasManager = {
      endRun() {},
      activateStep2ManualAlignmentMode() {},
      resetDrawingCompare() {},
      undo() {},
      cancelRun() {},
      activateManualAlignmentMode() {},
      loadDrawingsForCompare() {},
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
      realignDrawingOverlay() {},
      updateDrawingMatrix() {},
      allActiveDrawings$: EMPTY,
    });

    drawingCompareSnackbarService = MockService(DrawingCompareSnackbarService);
    spyOnAllFunctions(drawingCompareSnackbarService);

    dialogService = MockService(MepDialogService);

    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      get cancelRunSuccess$() {
        return EMPTY;
      },
      setCanvasTool: jest.fn(),
      canvasTool: signal(undefined),
    });

    versionDrawingsApi = {
      createVersionDrawingHub(estimateId: string) {},
      disconnectVersionDrawingHub(estimateId: string) {},
      orchestrateCopyAnnotations(versionDrawingRequests: VersionDrawingRequest[]) {},
      orchestrateCopyAnnotationsToNewDrawingsCompleted() {},
      orchestrateCopyAnnotationsToNewDrawingsCanceled(correlationIds: string[], estimateId: string) {},
      requestsInProgress$: EMPTY,
    } as VersionDrawingsApi;

    keyboardShortcutConfig = MockService(GraphicalTakeoffKeyboardShortcutConfig, {
      undo: { description: 'undo' } as KeyboardShortcutData,
    });

    drawingCompareFacade = MockService(DrawingCompareFacade, {
      drawingCompareConfig: signal({
        originalDrawing: { name: 'abc' },
        revisedDrawing: { name: 'def' },
      } as DrawingCompareConfig),
      activeContext$: EMPTY,
      activeContext: signal({ type: DrawingCompareContextType.None }),
      closeContext() {},
      drawingCompareDeactivated() {},
      manualAlignStep1() {},
      manualAlignStep2() {},
      realignDrawingDeactivated() {},
      automaticallyAlignDrawings: jest.fn(),
      manuallyAlignDrawings: jest.fn(),
      resetDrawingCompareMatrix: jest.fn(),
    });

    resetMatrixSpy = jest.spyOn(drawingCompareFacade, 'resetDrawingCompareMatrix');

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
        DrawingCompareAlignContainerComponent,
        MockComponent(CompareDrawingsToolbarComponent),
        MockComponent(CanvasComponent),
        MockComponent(CanvasLayoutComponent),
        MockComponent(CanvasNavigationToolbarComponent),
        MockComponent(KeyboardShortcutsComponent),
      ],
      providers: [
        DrawingCompareSnackbarService,
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: DrawingCompareServiceConfig, useValue: drawingCompareServiceConfig },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: DrawingCompareSnackbarService, useValue: drawingCompareSnackbarService },
        { provide: MepDialogService, useValue: dialogService },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: GraphicalTakeoffKeyboardShortcutConfig, useValue: keyboardShortcutConfig },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        { provide: VersionDrawingsApi, useValue: versionDrawingsApi },
        { provide: DrawingCompareFacade, useValue: drawingCompareFacade },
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
    fixture = TestBed.createComponent(DrawingCompareAlignContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('keyboardShortcutsDataSource', () => {
    it('should include keyboard shortcuts in order', () => {
      createComponent();
      expect(component.keyboardShortcutsDataSource).toEqual([
        keyboardShortcutConfig.undo,
        keyboardShortcutConfig.addToRun,
      ]);
    });
  });

  describe('constructor', () => {
    it('should reset the drawing compare matrix in state', () => {
      createComponent();
      expect(resetMatrixSpy).toHaveBeenCalled();
    });

    it('should set the drawing compare mode to automatic', () => {
      createComponent();
      expect(component.drawingCompareMode).toBe(DrawingCompareMode.auto);
    });

    it('should call versionDrawingsApi.createVersionDrawingHub with the selectedEstimateId when selectedEstimateId$ emits', () => {
      const estimatesApi = TestBed.inject(EstimatesApi);
      const mockEstimateId = 'mock-estimate-id';
      estimatesApi.selectedEstimateId$ = of(mockEstimateId);
      jest.spyOn(versionDrawingsApi, 'createVersionDrawingHub');

      createComponent();

      expect(versionDrawingsApi.createVersionDrawingHub).toHaveBeenCalledTimes(1);
      expect(versionDrawingsApi.createVersionDrawingHub).toHaveBeenCalledWith(mockEstimateId);
    });

    it('should cancel manual align when cancel run success', () => {
      const cancelRunSuccess$ = new Subject<CancelRunData>();
      jest.spyOn(sharedGraphicalTakeoffApi, 'cancelRunSuccess$', 'get').mockReturnValue(cancelRunSuccess$);
      jest.spyOn(canvasManager, 'resetDrawingCompare');
      jest.spyOn(drawingCompareFacade, 'automaticallyAlignDrawings');
      jest.spyOn(drawingCompareFacade, 'closeContext');

      createComponent();
      jest.spyOn(component.toggleSpinner, 'emit');

      cancelRunSuccess$.next({} as CancelRunData);

      expect(component.toggleSpinner.emit).toHaveBeenCalledWith(true);
      expect(drawingCompareSnackbarService.hideAllSnackbars).toHaveBeenCalled();
      expect(canvasManager.resetDrawingCompare).toHaveBeenCalled();
      expect(component.isInManualAlignMode).toEqual(false);
      expect(component.manualAlignStep1Points).toEqual([]);
      expect(component.manualAlignStep2Points).toEqual([]);
      expect(component.isNextBtnDisabled).toEqual(true);
      expect(drawingCompareFacade.closeContext).toHaveBeenCalled();
      expect(drawingCompareFacade.automaticallyAlignDrawings).toHaveBeenCalledWith(
        component.drawingCompareConfig().originalDrawing.pngPath,
        component.drawingCompareConfig().revisedDrawing.pngPath,
        drawingCompareServiceConfig.drawingCompareSettings.drawingCompareFeatureCount,
        drawingCompareServiceConfig.drawingCompareSettings.drawingCompareFeaturePercent,
        null,
        -component.drawingCompareConfig().originalDrawing.rotation
      );
    });

    describe('manual align steps', () => {
      let canvasTool: WritableSignal<ManualDrawingAlignTool>;

      beforeEach(() => {
        canvasTool = signal(undefined);
        jest.spyOn(sharedGraphicalTakeoffApi, 'canvasTool').mockImplementation(canvasTool);
      });

      describe('when values are invalid', () => {
        it('should not set annotation values or enable next buttons when there is no valid manualAlignStep', () => {
          drawingCompareFacade.activeContext$ = of({ type: DrawingCompareContextType.None });
          createComponent();

          canvasTool.set({ name: MiscFabricGroupType.manualDrawingAlign, points: [] });
          fixture.detectChanges();

          expect(component.manualAlignStep1Points).toEqual([]);
          expect(component.manualAlignStep2Points).toEqual([]);
          expect(component.isNextBtnDisabled).toBe(true);
        });
      });

      describe('when in manual align step 1', () => {
        it('should store the reference point annotations from step 1', () => {
          drawingCompareFacade.activeContext = signal({ type: DrawingCompareContextType.AlignmentManualStep1 });
          createComponent();

          canvasTool.set({
            name: MiscFabricGroupType.manualDrawingAlign,
            points: [
              { x: 1, y: 10 },
              { x: 2, y: 20 },
            ],
          });
          fixture.detectChanges();

          expect(component.manualAlignStep1Points.length).toBe(2);
          expect(component.manualAlignStep1Points).toEqual([
            { x: 1, y: 10 },
            { x: 2, y: 20 },
          ]);
        });

        it('should store an empty array if annotations from step 1 are falsy', () => {
          drawingCompareFacade.activeContext = signal({ type: DrawingCompareContextType.AlignmentManualStep1 });
          createComponent();

          canvasTool.set({
            name: MiscFabricGroupType.manualDrawingAlign,
            points: [],
          });
          fixture.detectChanges();

          expect(component.manualAlignStep1Points.length).toBe(0);
          expect(component.manualAlignStep1Points).toEqual([]);
        });

        it('should enable the next button to proceed to step 2 if there are two annotations', () => {
          drawingCompareFacade.activeContext = signal({ type: DrawingCompareContextType.AlignmentManualStep1 });
          createComponent();

          canvasTool.set({
            name: MiscFabricGroupType.manualDrawingAlign,
            points: [
              { x: 1, y: 10 },
              { x: 2, y: 20 },
            ],
          });
          fixture.detectChanges();

          expect(component.isNextBtnDisabled).toBe(false);
        });

        it('should NOT enable the next button to proceed to step 2 if there are not two annotations', () => {
          drawingCompareFacade.activeContext = signal({ type: DrawingCompareContextType.AlignmentManualStep1 });
          createComponent();

          canvasTool.set({
            name: MiscFabricGroupType.manualDrawingAlign,
            points: [{ x: 1, y: 10 }],
          });
          fixture.detectChanges();

          expect(component.isNextBtnDisabled).toBe(true);
        });
      });

      describe('when in manual align step 2', () => {
        it('should store the reference point annotations from step 2', () => {
          drawingCompareFacade.activeContext = signal({ type: DrawingCompareContextType.AlignmentManualStep2 });
          createComponent();

          canvasTool.set({
            name: MiscFabricGroupType.manualDrawingAlign,
            points: [
              { x: 1, y: 10 },
              { x: 2, y: 20 },
            ],
          });
          fixture.detectChanges();

          expect(component.manualAlignStep2Points.length).toBe(2);
          expect(component.manualAlignStep2Points).toEqual([
            { x: 1, y: 10 },
            { x: 2, y: 20 },
          ]);
        });

        it('should store an empty array if annotations from step 2 are falsy', () => {
          drawingCompareFacade.activeContext = signal({ type: DrawingCompareContextType.AlignmentManualStep2 });
          createComponent();

          canvasTool.set({
            name: MiscFabricGroupType.manualDrawingAlign,
            points: [],
          });
          fixture.detectChanges();

          expect(component.manualAlignStep2Points.length).toBe(0);
          expect(component.manualAlignStep2Points).toEqual([]);
          expect(component.isNextBtnDisabled).toBe(true);
        });

        it('should enable the next button to proceed beyond step 2 if there are two annotations', () => {
          drawingCompareFacade.activeContext = signal({ type: DrawingCompareContextType.AlignmentManualStep2 });
          createComponent();

          canvasTool.set({
            name: MiscFabricGroupType.manualDrawingAlign,
            points: [
              { x: 1, y: 10 },
              { x: 2, y: 20 },
            ],
          });
          fixture.detectChanges();

          expect(component.isNextBtnDisabled).toBe(false);
        });

        it('should NOT enable the next button to proceed beyond step 2 if there are not two annotations', () => {
          drawingCompareFacade.activeContext$ = of({ type: DrawingCompareContextType.AlignmentManualStep2 });
          createComponent();

          canvasTool.set({
            name: MiscFabricGroupType.manualDrawingAlign,
            points: [{ x: 1, y: 10 }],
          });
          fixture.detectChanges();

          expect(component.isNextBtnDisabled).toBe(true);
        });
      });
    });
  });

  describe('ngOnInit', () => {
    const testCases: {
      hasAnnotationsOriginal: boolean;
      hasAnnotationsRevised: boolean;
      revisedVersionNumber?: number;
      canCopyAllAnnotations: boolean;
    }[] = [
      { hasAnnotationsOriginal: false, hasAnnotationsRevised: false, canCopyAllAnnotations: true },
      { hasAnnotationsOriginal: false, hasAnnotationsRevised: true, canCopyAllAnnotations: false },
      { hasAnnotationsOriginal: true, hasAnnotationsRevised: false, canCopyAllAnnotations: true },
      { hasAnnotationsOriginal: true, hasAnnotationsRevised: true, canCopyAllAnnotations: false },
      {
        hasAnnotationsOriginal: false,
        hasAnnotationsRevised: false,
        revisedVersionNumber: 1,
        canCopyAllAnnotations: true,
      },
      {
        hasAnnotationsOriginal: false,
        hasAnnotationsRevised: false,
        revisedVersionNumber: 2,
        canCopyAllAnnotations: false,
      },
    ];

    testCases.forEach((testCase) => {
      it(`should set value of canCopyAllAnnotations`, () => {
        const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
        drawingCompareFacade.drawingCompareConfig = signal({
          originalDrawing: { name: 'abc', hasAnnotations: testCase.hasAnnotationsOriginal },
          revisedDrawing: {
            name: 'def',
            hasAnnotations: testCase.hasAnnotationsRevised,
            versionNumber: testCase.revisedVersionNumber,
          },
        } as DrawingCompareConfig);
        createComponent();
        fixture.detectChanges();

        component.ngOnInit();

        expect(component.canCopyAllAnnotations).toBe(testCase.canCopyAllAnnotations);
      });
    });

    it('should ensure all snackbars are hidden', () => {
      createComponent();

      expect(drawingCompareSnackbarService.hideAllSnackbars).toHaveBeenCalled();
    });

    it('should call getBaseMatrix', () => {
      createComponent();
      const matrixSpy = jest.spyOn(component, 'getBaseMatrix');
      component.ngOnInit();
      expect(matrixSpy).toHaveBeenCalledWith(undefined);
      expect(matrixSpy).toHaveBeenCalledTimes(1);
    });

    describe('versionDrawingsApi.requestsInProgress$.', () => {
      it(`should refresh the drawings state if featureDrawingVersioningSagaEnabled is CompletedSuccessfully and a version drawing request completed successfully
        and clear the requests in progress`, () => {
        const versionDrawingsApi = TestBed.inject(VersionDrawingsApi);
        const drawingsApi = TestBed.inject(DrawingsApi);
        const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
        jest.spyOn(drawingsApi, 'refreshDrawings');
        jest.spyOn(versionDrawingsApi, 'orchestrateCopyAnnotationsToNewDrawingsCompleted');

        drawingCompareFacade.drawingCompareConfig = signal({
          originalDrawing: { id: '123456' },
          revisedDrawing: { id: '5779877' },
        } as DrawingCompareConfig);

        createComponent();

        component.estimateId = 'Est_1234';
        component.refreshDrawingsInProgress = false;

        versionDrawingsApi.requestsInProgress$ = of([
          {
            status: VersionDrawingRequestStatus.CompletedSuccessfully,
            originalDrawingId: '123456',
          },
        ] as VersionDrawingRequest[]);

        component.ngOnInit();
        fixture.detectChanges();

        expect(component.refreshDrawingsInProgress).toBe(true);
        expect(drawingsApi.refreshDrawings).toHaveBeenCalledWith('Est_1234');
        expect(versionDrawingsApi.orchestrateCopyAnnotationsToNewDrawingsCompleted).toHaveBeenCalled();
      });

      it(`should not refresh the drawings state and deactivate Drawing Compare Mode if the version drawing request completed with errors but still
        and clear the requests in progress`, () => {
        const versionDrawingsApi = TestBed.inject(VersionDrawingsApi);
        const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
        drawingCompareFacade.drawingCompareConfig = signal({
          originalDrawing: { id: '123456' },
          revisedDrawing: { id: '5779877' },
        } as DrawingCompareConfig);

        jest.spyOn(drawingsApi, 'refreshDrawings');
        jest.spyOn(drawingsApi, 'selectDrawing').mockReturnValue();
        jest.spyOn(versionDrawingsApi, 'orchestrateCopyAnnotationsToNewDrawingsCompleted');

        createComponent();
        jest.spyOn(component, 'deactivateDrawingCompareMode').mockReturnValue();

        component.estimateId = 'Est_1234';

        versionDrawingsApi.requestsInProgress$ = of([
          {
            status: VersionDrawingRequestStatus.Failed,
            originalDrawingId: '123456',
          },
        ] as VersionDrawingRequest[]);

        component.ngOnInit();
        fixture.detectChanges();

        expect(drawingsApi.refreshDrawings).not.toHaveBeenCalled();
        expect(drawingsApi.selectDrawing).toHaveBeenCalledWith('123456');
        expect(component.deactivateDrawingCompareMode).toHaveBeenCalledWith(false);
        expect(versionDrawingsApi.orchestrateCopyAnnotationsToNewDrawingsCompleted).toHaveBeenCalled();
      });

      it(`should select the new drawing version and deactivate Drawing Compare mode if
        version drawing request completed successfully and the drawings have been refreshed`, () => {
        const versionDrawingsApi = TestBed.inject(VersionDrawingsApi);
        const drawingsApi = TestBed.inject(DrawingsApi);
        const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
        const allActiveDrawingsSubject = new Subject<Drawing[]>();
        drawingsApi.allActiveDrawings$ = allActiveDrawingsSubject.asObservable();
        drawingCompareFacade.drawingCompareConfig = signal({
          originalDrawing: { id: '123456' },
          revisedDrawing: { id: '5779877' },
        } as DrawingCompareConfig);

        createComponent();
        component.estimateId = 'Est_1234';

        jest.spyOn(component, 'deactivateDrawingCompareMode').mockReturnValue();
        jest.spyOn(drawingsApi, 'selectDrawing').mockReturnValue();

        versionDrawingsApi.requestsInProgress$ = of([
          {
            status: VersionDrawingRequestStatus.CompletedSuccessfully,
            originalDrawingId: '',
            estimateId: '',
          },
        ] as VersionDrawingRequest[]);

        component.refreshDrawingsInProgress = true;
        component.ngOnInit();
        fixture.detectChanges();
        allActiveDrawingsSubject.next([]);
        allActiveDrawingsSubject.next([{ id: 'Est_1234' }] as Drawing[]);

        expect(component.refreshDrawingsInProgress).toBe(false);
        expect(drawingsApi.selectDrawing).toHaveBeenCalledTimes(1);
        expect(drawingsApi.selectDrawing).toHaveBeenCalledWith('123456');
        expect(component.deactivateDrawingCompareMode).toHaveBeenCalledTimes(1);
        expect(component.deactivateDrawingCompareMode).toHaveBeenCalledWith(true);
      });

      it(`should do nothing if featureDrawingVersioningSagaEnabled is true and a version drawing request is still in progress`, () => {
        const versionDrawingsApi = TestBed.inject(VersionDrawingsApi);
        const drawingsApi = TestBed.inject(DrawingsApi);
        const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
        jest.spyOn(drawingsApi, 'refreshDrawings');
        jest.spyOn(versionDrawingsApi, 'orchestrateCopyAnnotationsToNewDrawingsCompleted');

        drawingCompareFacade.drawingCompareConfig = signal(<any>{
          originalDrawing: { id: '123456' },
          revisedDrawing: { id: '5779877' },
        });

        createComponent();
        component.estimateId = 'Est_1234';

        versionDrawingsApi.requestsInProgress$ = of([
          {
            status: null,
            originalDrawingId: '123456',
          },
        ] as VersionDrawingRequest[]);

        component.ngOnInit();
        fixture.detectChanges();

        expect(drawingsApi.refreshDrawings).not.toHaveBeenCalled();
        expect(versionDrawingsApi.orchestrateCopyAnnotationsToNewDrawingsCompleted).not.toHaveBeenCalled();
      });
    });

    describe('drawingCompareMatrix$ subscribe', () => {
      it('should call loadDrawingsForCompare when the matrix in state changes', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
        jest.spyOn(canvasManager, 'loadDrawingsForCompare').mockReturnValue(Promise.resolve(true));

        const drawingCompareMatrix = {
          a: 5.456,
          b: -0.09864,
          c: 0.09864,
          d: 5.456,
          tx: 78.123456,
          ty: 52.789123,
        };

        const resultMatrix = {
          a: 5.456,
          b: 0.09864,
          c: -0.09864,
          d: 5.456,
          tx: 78.123456,
          ty: 52.789123,
        };

        const drawingCompareConfig = {
          originalDrawing: { id: '123456' },
          revisedDrawing: { id: '5779877' },
        } as DrawingCompareConfig;

        drawingCompareFacade.drawingCompareMatrix$ = of({}, drawingCompareMatrix);
        drawingCompareFacade.drawingCompareConfig = signal(drawingCompareConfig);

        createComponent();
        component.drawingCompareMode = DrawingCompareMode.manual;

        component.ngOnInit();

        expect(canvasManager.loadDrawingsForCompare).toHaveBeenCalledWith(drawingCompareConfig, resultMatrix);
        expect(component.currentMatrix).toEqual(resultMatrix);
      });

      it('should invert the positive and negative skews of teh returned matrix and the drawing compare mode is manual', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
        jest.spyOn(canvasManager, 'loadDrawingsForCompare').mockReturnValue(Promise.resolve(true));

        const returnedMatrix = {
          a: 5.456,
          b: -456,
          c: 123,
          d: 5.456,
          tx: 78.123456,
          ty: 52.789123,
        };

        const expectedMatrix = {
          a: 5.456,
          b: 456,
          c: -123,
          d: 5.456,
          tx: 78.123456,
          ty: 52.789123,
        };

        const drawingCompareConfig = {
          originalDrawing: { id: '123456' },
          revisedDrawing: { id: '5779877' },
        } as DrawingCompareConfig;

        drawingCompareFacade.drawingCompareMatrix$ = of({}, returnedMatrix);
        drawingCompareFacade.drawingCompareConfig = signal(drawingCompareConfig);

        createComponent();
        component.drawingCompareMode = DrawingCompareMode.manual;

        component.ngOnInit();

        expect(canvasManager.loadDrawingsForCompare).toHaveBeenCalledWith(drawingCompareConfig, expectedMatrix);
        expect(component.currentMatrix).toEqual(expectedMatrix);
      });

      it('should not invert the positive and negative skews of thh returned matrix if the drawing compare mode is automatic', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
        jest.spyOn(canvasManager, 'loadDrawingsForCompare').mockReturnValue(Promise.resolve(true));

        const returnedMatrix = {
          a: 5.456,
          b: -456,
          c: 123,
          d: 5.456,
          tx: 78.123456,
          ty: 52.789123,
        };

        const drawingCompareConfig = {
          originalDrawing: { id: '123456' },
          revisedDrawing: { id: '5779877' },
        } as DrawingCompareConfig;

        drawingCompareFacade.drawingCompareMatrix$ = of({}, returnedMatrix);
        drawingCompareFacade.drawingCompareConfig = signal(drawingCompareConfig);

        createComponent();
        component.drawingCompareMode = DrawingCompareMode.auto;

        component.ngOnInit();

        expect(canvasManager.loadDrawingsForCompare).toHaveBeenCalledWith(drawingCompareConfig, returnedMatrix);
        expect(component.currentMatrix).toEqual(returnedMatrix);
      });

      it('should set the current matrix to default (no transformation) if the matrix in state is a blank object', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
        jest.spyOn(canvasManager, 'loadDrawingsForCompare').mockReturnValue(Promise.resolve(true));

        const returnedMatrix = {};

        const drawingCompareConfig = {
          originalDrawing: { id: '123456' },
          revisedDrawing: { id: '5779877' },
        } as DrawingCompareConfig;

        drawingCompareFacade.drawingCompareMatrix$ = of({}, returnedMatrix);
        drawingCompareFacade.drawingCompareConfig = signal(drawingCompareConfig);

        createComponent();
        component.drawingCompareMode = DrawingCompareMode.manual;

        component.ngOnInit();

        expect(canvasManager.loadDrawingsForCompare).toHaveBeenCalledWith(drawingCompareConfig, {
          a: 1,
          b: -0,
          c: -0,
          d: 1,
          tx: 0,
          ty: 0,
        });
        expect(component.currentMatrix).toEqual({ a: 1, b: -0, c: -0, d: 1, tx: 0, ty: 0 });
      });

      it('should display a snackbar for automatic alignment success', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
        jest.spyOn(canvasManager, 'loadDrawingsForCompare').mockReturnValue(Promise.resolve(true));

        const returnedMatrix = {};

        const drawingCompareConfig = {
          originalDrawing: { id: '123456' },
          revisedDrawing: { id: '5779877' },
        } as DrawingCompareConfig;

        drawingCompareFacade.drawingCompareMatrix$ = of({}, returnedMatrix);
        createComponent();
        drawingCompareFacade.drawingCompareConfig = signal(drawingCompareConfig);
        component.drawingCompareMode = DrawingCompareMode.auto;

        component.ngOnInit();

        expect(drawingCompareSnackbarService.toggleAutoAlignSuccess).toHaveBeenCalledWith(true);
      });

      it('should display a snackbar for manual alignment success', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
        jest.spyOn(canvasManager, 'loadDrawingsForCompare').mockReturnValue(Promise.resolve(true));

        const returnedMatrix = {};

        const drawingCompareConfig = {
          originalDrawing: { id: '123456' },
          revisedDrawing: { id: '5779877' },
          realignMode: false,
        } as DrawingCompareConfig;

        drawingCompareFacade.drawingCompareMatrix$ = of({}, returnedMatrix);
        createComponent();
        drawingCompareFacade.drawingCompareConfig = signal(drawingCompareConfig);
        component.drawingCompareMode = DrawingCompareMode.manual;

        component.ngOnInit();

        expect(drawingCompareSnackbarService.toggleManualAlignSuccess).toHaveBeenCalledWith(true);
        expect(drawingCompareSnackbarService.toggleRealignSuccess).not.toHaveBeenCalledWith(true);
      });

      it('should display a snackbar for realign success', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);

        const returnedMatrix = {};

        const drawingCompareConfig = {
          originalDrawing: { id: '123456' },
          revisedDrawing: { id: '5779877' },
          realignMode: true,
        } as DrawingCompareConfig;

        jest.spyOn(canvasManager, 'loadDrawingsForCompare').mockReturnValue(Promise.resolve(true));
        drawingCompareFacade.drawingCompareMatrix$ = of({}, returnedMatrix);
        drawingCompareFacade.drawingCompareConfig = signal(drawingCompareConfig);
        createComponent();
        component.drawingCompareMode = DrawingCompareMode.manual;

        component.ngOnInit();

        expect(drawingCompareSnackbarService.toggleRealignSuccess).toHaveBeenCalledWith(true);
        expect(drawingCompareSnackbarService.toggleManualAlignSuccess).not.toHaveBeenCalledWith(true);
      });

      it('should NOT display a snackbar if not valid drawing compare mode', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
        jest.spyOn(canvasManager, 'loadDrawingsForCompare').mockReturnValue(Promise.resolve(true));

        const returnedMatrix = {};

        const drawingCompareConfig = {
          originalDrawing: { id: '123456' },
          revisedDrawing: { id: '5779877' },
        } as DrawingCompareConfig;

        createComponent();
        drawingCompareFacade.drawingCompareMatrix$ = of({}, returnedMatrix);
        drawingCompareFacade.drawingCompareConfig = signal(drawingCompareConfig);
        component.drawingCompareMode = null;

        component.ngOnInit();

        expect(drawingCompareSnackbarService.toggleAutoAlignSuccess).not.toHaveBeenCalled();
        expect(drawingCompareSnackbarService.toggleManualAlignSuccess).not.toHaveBeenCalled();
        expect(drawingCompareSnackbarService.toggleRealignSuccess).not.toHaveBeenCalled();
      });
    });

    it('should NOT display a snackbar if isDrawingAlignError is true', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      jest.spyOn(canvasManager, 'loadDrawingsForCompare');

      const returnedMatrix = {};

      const drawingCompareConfig = {
        originalDrawing: { id: '123456' },
        revisedDrawing: { id: '5779877' },
      } as DrawingCompareConfig;

      drawingCompareFacade.drawingCompareMatrix$ = of({}, returnedMatrix);
      drawingCompareFacade.isDrawingAlignError$ = of(true);
      createComponent();
      drawingCompareFacade.drawingCompareConfig = signal(drawingCompareConfig);
      component.drawingCompareMode = DrawingCompareMode.auto;

      component.ngOnInit();

      expect(drawingCompareSnackbarService.toggleAutoAlignSuccess).not.toHaveBeenCalled();
      expect(drawingCompareSnackbarService.toggleManualAlignSuccess).not.toHaveBeenCalled();
      expect(drawingCompareSnackbarService.toggleRealignSuccess).not.toHaveBeenCalled();
    });

    it('should call automaticallyAlignDrawing on drawingCompareFacade', () => {
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      const alignSpy = jest.spyOn(drawingCompareFacade, 'automaticallyAlignDrawings');
      const drawingCompareServiceConfig = TestBed.inject(DrawingCompareServiceConfig);
      drawingCompareServiceConfig.drawingCompareSettings = {
        drawingCompareAutoURI: 'testAuto',
        drawingCompareManualURI: 'testManual',
        drawingCompareFeatureCount: 1,
        drawingCompareFeaturePercent: 2,
      };
      drawingCompareFacade.drawingCompareConfig = signal({
        originalDrawing: {
          pngPath: 'original',
          rotation: -270,
        },
        revisedDrawing: {
          pngPath: 'revised',
        },
        realignMode: false,
      } as DrawingCompareConfig);

      createComponent();
      const manualAlignSpy = jest.spyOn(component, 'onActivateManualAlignMode');

      component.ngOnInit();

      expect(alignSpy).toHaveBeenCalledWith('original', 'revised', 1, 2, null, 270);
      expect(manualAlignSpy).not.toHaveBeenCalled();
    });

    it('should set realign matrix and activate manual align mode if realignMode is true', fakeAsync(() => {
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      const autoAlignSpy = jest.spyOn(drawingCompareFacade, 'automaticallyAlignDrawings');
      const drawingCompareConfig = {
        originalDrawing: { name: 'abc' },
        revisedDrawing: { name: 'def' },
        realignMode: true,
      } as DrawingCompareConfig;

      const resultMatrix = {
        a: 1,
        b: 0,
        c: 0,
        d: 1,
        tx: 0,
        ty: 0,
      };

      jest.spyOn(canvasManager, 'loadDrawingsForCompare').mockReturnValue(Promise.resolve(true));
      drawingCompareFacade.drawingCompareConfig = signal(drawingCompareConfig);

      createComponent();
      const manualAlignStep1 = jest.spyOn(drawingCompareFacade, 'manualAlignStep1');

      component.ngOnInit();

      fixture.whenStable().then(() => {
        expect(manualAlignStep1).toHaveBeenCalled();
        expect(component.currentMatrix).toEqual(resultMatrix);
        expect(component.isInManualAlignMode).toBe(true);
      });

      expect(canvasManager.loadDrawingsForCompare).toHaveBeenCalledWith(drawingCompareConfig, resultMatrix);
      expect(autoAlignSpy).not.toHaveBeenCalled();
    }));
  });

  describe('deactivateDrawingCompareMode()', () => {
    it('should emit deactivate drawing compare event with success message if drawing compare is complete', () => {
      createComponent();
      jest.spyOn(component.deactivateDrawingCompare, 'emit');

      component.deactivateDrawingCompareMode(true);

      expect(component.deactivateDrawingCompare.emit).toHaveBeenCalledWith({
        success: true,
        message: 'sharedDrawingCompareFeature.alignment.completeMsg',
      });
    });

    it('should emit deactivate drawing compare event with failure message if drawing compare fails', () => {
      createComponent();
      jest.spyOn(component.deactivateDrawingCompare, 'emit');

      component.deactivateDrawingCompareMode(false);

      expect(component.deactivateDrawingCompare.emit).toHaveBeenCalledWith({
        success: false,
        message: 'sharedDrawingCompareFeature.alignment.failedMsg',
      });
    });
  });

  describe('getBaseMatrix()', () => {
    it('should return null if there is no matrix', () => {
      createComponent();
      const result = component.getBaseMatrix(null);
      expect(result).toBeNull();
    });

    it('should return a matrix in the valid order if a matrix is provided', () => {
      createComponent();
      const inputMatrix = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };
      const outputMatrix = '1,3,5,2,4,6,0,0,1';
      const result = component.getBaseMatrix(inputMatrix);
      expect(result).toBe(outputMatrix);
    });
  });

  describe('onActivateManualAlignMode()', () => {
    it('should reset manual alignment values', () => {
      createComponent();
      component.onActivateManualAlignMode();

      expect(component.isInManualAlignMode).toBe(true);
      expect(component.isNextBtnDisabled).toBe(true);
      expect(component.manualAlignStep1Points).toEqual([]);
      expect(component.manualAlignStep2Points).toEqual([]);
      expect(component.snackbarService.hideAllSnackbars).toHaveBeenCalled();
      expect(component.snackbarService.toggleManualAlignStepOne).toHaveBeenCalledWith(true);
      expect(component.drawingCompareMode).toEqual(DrawingCompareMode.manual);
    });

    it('should set isInManualAlignMode to true', () => {
      createComponent();
      component.isInManualAlignMode = false;

      component.onActivateManualAlignMode();

      expect(component.isInManualAlignMode).toBe(true);
    });
  });

  describe('onManualAlignNextClick()', () => {
    it('should call onActivateStep2ManualAlignMode() if on step 1 of manual align mode', () => {
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      drawingCompareFacade.activeContext = signal({ type: DrawingCompareContextType.AlignmentManualStep1 });
      createComponent();
      const onActivateStep2ManualAlignModeSpy = jest.spyOn(component, 'onActivateStep2ManualAlignMode');

      component.onManualAlignNextClick();

      expect(onActivateStep2ManualAlignModeSpy).toHaveBeenCalled();
    });

    it('should call onManualAlignmentComplete() if on step 2 is complete', () => {
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      drawingCompareFacade.activeContext = signal({ type: DrawingCompareContextType.None });

      createComponent();
      const onManualAlignmentCompleteSpy = jest.spyOn(component, 'onManualAlignmentComplete').mockReturnValue();

      component.onManualAlignNextClick();

      expect(onManualAlignmentCompleteSpy).toHaveBeenCalled();
    });
  });

  describe('onActivateStep2ManualAlignMode()', () => {
    it('should activate step 2 of manual align mode', () => {
      createComponent();
      jest.spyOn(canvasManager, 'activateStep2ManualAlignmentMode');

      component.onActivateStep2ManualAlignMode();

      expect(canvasManager.activateStep2ManualAlignmentMode).toHaveBeenCalled();
      expect(drawingCompareSnackbarService.toggleManualAlignStepOne).toHaveBeenCalledWith(false);
      expect(drawingCompareSnackbarService.toggleManualAlignStepTwo).toHaveBeenCalledWith(true);
    });
  });

  describe('onCancelDrawingCompareMode()', () => {
    it('should deactivate drawing compare by calling deactivateDrawingCompareMode()', () => {
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      jest.spyOn(drawingCompareFacade, 'realignDrawingDeactivated');
      jest.spyOn(drawingCompareFacade, 'drawingCompareDeactivated');

      createComponent();
      const deactivateSpy = jest.spyOn(component, 'deactivateDrawingCompareMode');

      component.onCancelDrawingCompareMode();

      expect(deactivateSpy).toHaveBeenCalledWith(null);
      expect(drawingCompareFacade.realignDrawingDeactivated).toHaveBeenCalled();
      expect(drawingCompareFacade.drawingCompareDeactivated).toHaveBeenCalled();
    });
  });

  describe('onManualAlignCancel()', () => {
    it('should call canvasManager cancel run', () => {
      createComponent();
      jest.spyOn(canvasManager, 'cancelRun');

      component.onManualAlignCancel();

      expect(canvasManager.cancelRun).toHaveBeenCalledWith(false);
    });
  });

  describe('cancelManualAlignMode()', () => {
    it('should reset manual alignment values and call automaticallyAlignDrawings', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      jest.spyOn(canvasManager, 'resetDrawingCompare');
      const drawingConfig = {
        originalDrawing: { name: 'abc' },
        revisedDrawing: { name: 'def' },
        realignMode: false,
      } as DrawingCompareConfig;

      drawingCompareFacade.drawingCompareConfig = signal(drawingConfig);
      drawingCompareFacade.activeContext$ = of({ type: DrawingCompareContextType.AlignmentManualStep2 });

      createComponent();
      jest.spyOn(component.toggleSpinner, 'emit');
      jest.spyOn(component, 'automaticallyAlignDrawings');
      jest.spyOn(component, 'onCancelDrawingCompareMode');
      jest.spyOn(drawingCompareFacade, 'closeContext');

      component.drawingCompareMode = DrawingCompareMode.manual;
      component.isInManualAlignMode = true;
      component.manualAlignStep1Points = [{ x: 1, y: 10 }];
      component.manualAlignStep2Points = [{ x: 3, y: 30 }];
      component.isNextBtnDisabled = false;

      component.cancelManualAlignMode();

      expect(component.automaticallyAlignDrawings).toHaveBeenCalled();
      expect(component.toggleSpinner.emit).toHaveBeenCalledWith(true);
      expect(component.snackbarService.hideAllSnackbars).toHaveBeenCalled();
      expect(canvasManager.resetDrawingCompare).toHaveBeenCalled();
      expect(component.manualAlignStep1Points).toEqual([]);
      expect(component.manualAlignStep2Points).toEqual([]);
      expect(component.isInManualAlignMode).toBe(false);
      expect(component.isNextBtnDisabled).toBe(true);
      expect(component.drawingCompareMode).toEqual(DrawingCompareMode.auto);
      expect(component.onCancelDrawingCompareMode).not.toHaveBeenCalled();
      expect(drawingCompareFacade.closeContext).toHaveBeenCalled();
    });

    it('should reset manual alignment values and call onCancelDrawingCompareMode if in realignMode', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      jest.spyOn(canvasManager, 'resetDrawingCompare');
      const drawingConfig = {
        originalDrawing: { name: 'abc' },
        revisedDrawing: { name: 'def' },
        realignMode: true,
      } as DrawingCompareConfig;

      jest.spyOn(canvasManager, 'loadDrawingsForCompare').mockReturnValue(Promise.resolve(false));
      drawingCompareFacade.drawingCompareConfig = signal(drawingConfig);
      drawingCompareFacade.activeContext$ = of({ type: DrawingCompareContextType.AlignmentManualStep2 });

      createComponent();
      jest.spyOn(component.toggleSpinner, 'emit');
      jest.spyOn(component, 'automaticallyAlignDrawings');
      jest.spyOn(component, 'onCancelDrawingCompareMode');
      jest.spyOn(drawingCompareFacade, 'closeContext');

      component.drawingCompareMode = DrawingCompareMode.manual;
      component.isInManualAlignMode = true;
      component.manualAlignStep1Points = [{ x: 1, y: 10 }];
      component.manualAlignStep2Points = [{ x: 3, y: 30 }];
      component.isNextBtnDisabled = false;

      component.cancelManualAlignMode();

      expect(component.automaticallyAlignDrawings).not.toHaveBeenCalled();
      expect(component.toggleSpinner.emit).toHaveBeenCalledWith(true);
      expect(component.snackbarService.hideAllSnackbars).toHaveBeenCalled();
      expect(canvasManager.resetDrawingCompare).toHaveBeenCalled();
      expect(component.manualAlignStep1Points).toEqual([]);
      expect(component.manualAlignStep2Points).toEqual([]);
      expect(component.isInManualAlignMode).toBe(false);
      expect(component.isNextBtnDisabled).toBe(true);
      expect(component.drawingCompareMode).not.toEqual(DrawingCompareMode.auto);
      expect(component.onCancelDrawingCompareMode).toHaveBeenCalled();
      expect(drawingCompareFacade.closeContext).toHaveBeenCalled();
    });
  });

  describe('activeContext', () => {
    it('should call onManualAlignNextClick when next is selected using the contact menu', fakeAsync(() => {
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      drawingCompareFacade.activeContext = signal({ type: DrawingCompareContextType.AlignmentManualStep2 });
      drawingCompareFacade.activeContext$ = of({ type: DrawingCompareContextType.AlignmentManualStep2 });

      createComponent();
      jest.spyOn(component, 'onManualAlignNextClick');

      component.ngOnInit();
      tick();

      expect(component.onManualAlignNextClick).toHaveBeenCalled();
    }));

    it('should call onActivateManualAlignMode when next is selected using the contact menu', fakeAsync(() => {
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      drawingCompareFacade.activeContext$ = of({ type: DrawingCompareContextType.AlignmentManualStep1 });

      createComponent();
      jest.spyOn(component, 'onActivateManualAlignMode');

      component.ngOnInit();
      tick();

      expect(component.onActivateManualAlignMode).toHaveBeenCalled();
    }));
  });

  describe('onManualAlignmentComplete()', () => {
    it('should show the loading spinner and disable manual alignment mode', () => {
      createComponent();
      component.manualAlignStep1Points = [
        { x: 10, y: 5 },
        { x: 500, y: 200 },
      ];
      component.manualAlignStep2Points = [...component.manualAlignStep1Points];

      jest.spyOn(component.toggleSpinner, 'emit');
      jest.spyOn(canvasManager, 'endRun');
      component.isInManualAlignMode = true;

      component.onManualAlignmentComplete();

      expect(component.toggleSpinner.emit).toHaveBeenCalledWith(true);
      expect(component.isInManualAlignMode).toBe(false);
      expect(canvasManager.endRun).toHaveBeenCalledWith(false);
    });

    it('should call manuallyAlignDrawing with the 4 points that were set', () => {
      jest.spyOn(drawingCompareFacade, 'manuallyAlignDrawings');

      createComponent();
      component.manualAlignStep1Points = [
        { x: 10, y: 5 },
        { x: 500, y: 200 },
      ];

      component.manualAlignStep2Points = [
        { x: 56, y: 25 },
        { x: 700, y: 600 },
      ];
      const result = [
        { key: 'a', value: 10 },
        { key: 'b', value: 5 },
        { key: 'c', value: 500 },
        { key: 'd', value: 200 },
        { key: 'e', value: 56 },
        { key: 'f', value: 25 },
        { key: 'g', value: 700 },
        { key: 'h', value: 600 },
      ];

      component.onManualAlignmentComplete();

      expect(drawingCompareFacade.manuallyAlignDrawings).toHaveBeenCalledWith(result);
    });

    it('should call canvasManager.endRun after manuallyAlignDrawing', () => {
      const manualAlignSpy = jest.spyOn(drawingCompareFacade, 'manuallyAlignDrawings');
      const endRunSpy = jest.spyOn(canvasManager, 'endRun');

      createComponent();
      component.manualAlignStep1Points = [
        { x: 10, y: 5 },
        { x: 500, y: 200 },
      ];
      component.manualAlignStep2Points = [
        { x: 56, y: 25 },
        { x: 700, y: 600 },
      ];

      component.onManualAlignmentComplete();

      const firstInvocationCallOrder = manualAlignSpy.mock.invocationCallOrder;
      const secondInvocationCallOrder = endRunSpy.mock.invocationCallOrder;

      const firstSmallest = firstInvocationCallOrder.reduce((acc, cur) => (acc < cur ? acc : cur));
      const secondSmallest = secondInvocationCallOrder.reduce((acc, cur) => (acc < cur ? acc : cur));

      expect(firstSmallest).toBeLessThan(secondSmallest);
    });
  });

  describe('onCopyAllAnnotations()', () => {
    let returnedMatrix;
    beforeEach(() => {
      returnedMatrix = {
        a: 5.456,
        b: -0.09864,
        c: 0.09864,
        d: 5.456,
        tx: 78.123456,
        ty: 52.789123,
      };
    });

    it('should show the loading spinner', () => {
      const drawingsApi = TestBed.inject(DrawingsApi);
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      drawingsApi.drawingOverlays$ = of([]);

      drawingCompareFacade.drawingCompareConfig = signal({
        originalDrawing: { id: 'orig_1234', name: 'Original_Drawing' },
        revisedDrawing: { id: 'rev_5678', name: 'Revised' },
      } as DrawingCompareConfig);

      createComponent();
      const spinnerSpy = jest.spyOn(component.toggleSpinner, 'emit');
      component.currentMatrix = returnedMatrix;

      fixture.detectChanges();

      component.onCopyAllAnnotations();

      expect(spinnerSpy).toHaveBeenCalledWith(true);
    });

    it(`should call orchestrateCopyAnnotations with a drawing request
      when the values are not null`, () => {
      const versionDrawingsApi = TestBed.inject(VersionDrawingsApi);
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);

      drawingCompareFacade.drawingCompareConfig = signal({
        originalDrawing: {
          id: 'orig_1234',
          name: 'Original_Drawing',
          imagePath: null,
          pngPath: 'http://test_original_pngPath',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        },
        revisedDrawing: {
          id: 'rev_5678',
          name: 'Revised_drawing',
          imagePath: null,
          pngPath: 'http://test_revised_pngPath',
        },
      } as DrawingCompareConfig);
      createComponent();
      component.estimateId = 'Est_56789';
      component.currentMatrix = { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 };
      jest.spyOn(versionDrawingsApi, 'orchestrateCopyAnnotations');
      fixture.detectChanges();

      component.onCopyAllAnnotations();

      expect(versionDrawingsApi.orchestrateCopyAnnotations).toHaveBeenCalledWith([
        expect.objectContaining({
          originalDrawingId: 'orig_1234',
          revisedDrawingId: 'rev_5678',
          transformMatrix: { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 },
          estimateId: 'Est_56789',
          status: null,
        }),
      ]);
    });

    it('should return the user to graphical takeoff if original drawing name is null', () => {
      const drawingsApi = TestBed.inject(DrawingsApi);
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      drawingsApi.drawingOverlays$ = of([]);

      drawingCompareFacade.drawingCompareConfig = signal({
        originalDrawing: { id: 'foo123', name: null },
        revisedDrawing: { id: '5678', name: 'Revised' },
      } as DrawingCompareConfig);
      createComponent();
      component.currentMatrix = { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 };
      const deactivateSpy = jest.spyOn(component, 'deactivateDrawingCompareMode');
      jest.spyOn(versionDrawingsApi, 'orchestrateCopyAnnotations');

      component.onCopyAllAnnotations();

      expect(versionDrawingsApi.orchestrateCopyAnnotations).not.toHaveBeenCalled();
      expect(deactivateSpy).toHaveBeenCalledWith(false);
    });

    it('should return the user to graphical takeoff if current matrix is null', () => {
      const drawingsApi = TestBed.inject(DrawingsApi);
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      drawingsApi.drawingOverlays$ = of([]);

      drawingCompareFacade.drawingCompareConfig = signal({
        originalDrawing: { id: 'foo123', name: 'test' },
        revisedDrawing: { id: null, name: 'Revised' },
      } as DrawingCompareConfig);
      createComponent();
      component.currentMatrix = null;
      const deactivateSpy = jest.spyOn(component, 'deactivateDrawingCompareMode');
      jest.spyOn(versionDrawingsApi, 'orchestrateCopyAnnotations');

      component.onCopyAllAnnotations();

      expect(versionDrawingsApi.orchestrateCopyAnnotations).not.toHaveBeenCalled();
      expect(deactivateSpy).toHaveBeenCalledWith(false);
    });

    it('should return the user to graphical takeoff if original drawing id is null', () => {
      const drawingsApi = TestBed.inject(DrawingsApi);
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      drawingsApi.drawingOverlays$ = of([]);

      drawingCompareFacade.drawingCompareConfig = signal({
        originalDrawing: { id: null, name: 'test' },
        revisedDrawing: { id: '5678', name: 'Revised' },
      } as DrawingCompareConfig);
      createComponent();
      component.currentMatrix = { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 };
      const deactivateSpy = jest.spyOn(component, 'deactivateDrawingCompareMode');
      jest.spyOn(versionDrawingsApi, 'orchestrateCopyAnnotations');

      component.onCopyAllAnnotations();

      expect(versionDrawingsApi.orchestrateCopyAnnotations).not.toHaveBeenCalled();
      expect(deactivateSpy).toHaveBeenCalledWith(false);
    });

    it('should return the user to graphical takeoff if revised drawing id is null', () => {
      const drawingsApi = TestBed.inject(DrawingsApi);
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      drawingsApi.drawingOverlays$ = of([]);

      drawingCompareFacade.drawingCompareConfig = signal({
        originalDrawing: { id: '1234', name: 'test' },
        revisedDrawing: { id: null, name: 'Revised' },
      } as DrawingCompareConfig);
      createComponent();
      component.currentMatrix = { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 };
      const deactivateSpy = jest.spyOn(component, 'deactivateDrawingCompareMode');
      jest.spyOn(versionDrawingsApi, 'orchestrateCopyAnnotations');

      component.onCopyAllAnnotations();

      expect(versionDrawingsApi.orchestrateCopyAnnotations).not.toHaveBeenCalled();
      expect(deactivateSpy).toHaveBeenCalledWith(false);
    });
  });

  describe('Save Overlay Popup Dialog', () => {
    describe('getOverlayName', () => {
      beforeEach(() => {
        const translocoService = TestBed.inject(TranslocoService);
        jest.spyOn(translocoService, 'translate').mockImplementation((key: string) => {
          if (key === 'sharedDrawingCompareFeature.alignment.versusAbbreviation') {
            return 'vs';
          }
          return key;
        });
      });

      it('should format drawing overlay name correctly', () => {
        const originalDrawing: Drawing = {
          id: 'original-id',
          name: 'Original Drawing',
          numberText: 'A-101',
        } as Drawing;

        const revisedDrawing: Drawing = {
          id: 'revised-id',
          name: 'Revised Drawing',
          numberText: 'A-102',
        } as Drawing;

        jest.spyOn(drawingCompareFacade, 'drawingCompareConfig').mockImplementation(
          signal({
            originalDrawing,
            revisedDrawing,
          } as DrawingCompareConfig)
        );

        createComponent();

        component.versus = 'vs';

        jest.spyOn<any, any>(component, 'getOverlayName');

        component.onSaveOverlay();

        expect(component.modalParameters.input).toContain('A-101 - Original Drawing');
        expect(component.modalParameters.input).toContain('vs');
        expect(component.modalParameters.input).toContain('A-102 - Revised Drawing');
      });

      it('should handle drawings with no numberText', () => {
        const originalDrawing: Drawing = {
          id: 'original-id',
          name: 'Original Drawing',
        } as Drawing;

        const revisedDrawing: Drawing = {
          id: 'revised-id',
          name: 'Revised Drawing',
        } as Drawing;

        jest.spyOn(drawingCompareFacade, 'drawingCompareConfig').mockImplementation(
          signal({
            originalDrawing,
            revisedDrawing,
          } as DrawingCompareConfig)
        );

        createComponent();

        component.versus = 'vs';

        component.onSaveOverlay();

        expect(component.modalParameters.input).toContain('Original Drawing');
        expect(component.modalParameters.input).toContain('vs');
        expect(component.modalParameters.input).toContain('Revised Drawing');
      });

      it('should handle mixed drawings (one with numberText, one without)', () => {
        const originalDrawing: Drawing = {
          id: 'original-id',
          name: 'Original Drawing',
          numberText: 'A-101',
        } as Drawing;

        const revisedDrawing: Drawing = {
          id: 'revised-id',
          name: 'Revised Drawing',
        } as Drawing;

        jest.spyOn(drawingCompareFacade, 'drawingCompareConfig').mockImplementation(
          signal({
            originalDrawing,
            revisedDrawing,
          } as DrawingCompareConfig)
        );

        createComponent();

        component.versus = 'vs';

        component.onSaveOverlay();

        expect(component.modalParameters.input).toContain('A-101 - Original Drawing');
        expect(component.modalParameters.input).toContain('vs');
        expect(component.modalParameters.input).toContain('Revised Drawing');
      });
    });

    describe('onSaveOverlay', () => {
      it('should set the modal parameters', () => {
        createComponent();
        component.onSaveOverlay();

        expect(component.modalParameters).toBeTruthy();
      });
    });

    describe('onModalShown', () => {
      it('should select the overlay name input', fakeAsync(() => {
        const input = document.createElement('input');
        jest.spyOn(input, 'select');
        jest.spyOn(document, 'getElementById').mockReturnValue(input);

        createComponent();
        component.onModalShown();
        tick();

        expect(document.getElementById).toHaveBeenCalledWith('overlayName');
        expect(input.select).toHaveBeenCalled();
      }));
    });

    describe('onModalHidden', () => {
      it('should null the modalParameters.input', () => {
        createComponent();
        component.modalParameters = {
          input: 'NOT NULL',
        };

        expect(component.modalParameters.input).not.toBeNull();
        component.onModalHidden();
        expect(component.modalParameters.input).toBeNull();
      });
    });

    describe('modalHide', () => {
      it('should call modal.instance.hide', () => {
        createComponent();
        component.modal = <any>{
          instance: {
            hide() {},
          },
        };
        const hideSpy = jest.spyOn(component.modal.instance, 'hide');

        component.modalHide(null);

        expect(hideSpy).toHaveBeenCalled();
      });
    });

    describe('modalCallback', () => {
      it('should call modal.instance.hide and saveDrawingOverlay from drawingsApi with a DrawingOverlay constructed from the drawing compare config and the modal input', () => {
        const confirmationDialog: MepDialogService = TestBed.inject(MepDialogService);
        const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
        jest.spyOn(confirmationDialog, 'customDialog');

        const drawingsApi = TestBed.inject(DrawingsApi);
        drawingsApi.drawingOverlays$ = of([]);
        const drawingCompareConfig = {
          originalDrawing: {
            id: '123456',
            transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
            imagePath: 'Original_Test_Path',
            pngPath: 'PNG_Path_Original',
          },
          revisedDrawing: {
            id: '5779877',
            imagePath: 'Revised_Test_path',
            pngPath: 'PNG_Path_Revised',
          },
        } as DrawingCompareConfig;
        drawingCompareFacade.drawingCompareConfig = signal(drawingCompareConfig);
        createComponent();
        component.currentMatrix = { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 };
        component.estimateId = 'EST_123456';
        component.modal = <any>{
          instance: {
            hide() {},
          },
        };
        jest.spyOn(component.modal.instance, 'hide');
        jest.spyOn(drawingsApi, 'saveDrawingOverlay');

        component.modalCallback({ input: 'Test Overlay' });
        const overlayResult = {
          id: null,
          name: 'Test Overlay',
          estimateId: 'EST_123456',
          initialDrawingId: '123456',
          initialDrawingPath: 'Original_Test_Path',
          initialDrawingMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          initialDrawingColor: '#A10000',
          initialDrawingTransparency: 0,
          revisedDrawingId: '5779877',
          revisedDrawingPath: 'Revised_Test_path',
          revisedDrawingMatrix: { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 },
          revisedDrawingColor: '#012394',
          revisedDrawingTransparency: 0,
        };

        expect(drawingsApi.saveDrawingOverlay).toHaveBeenCalledWith(overlayResult, false);
        expect(component.modal.instance.hide).toHaveBeenCalled();
        expect(confirmationDialog.customDialog).not.toHaveBeenCalled();
      });

      describe('If overlay already exists with the same original and revised id', () => {
        it(`should show a confirmation message to the user explaing that an overlay already exists and will be deleted
        - on ok replace the DrawingOverlay with a DrawingOverlay constructed from the drawing compare config and the modal input`, () => {
          const confirmationDialog: MepDialogService = TestBed.inject(MepDialogService);
          const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
          jest.spyOn(confirmationDialog, 'customDialog').mockReturnValue({ afterClosed$: of(true) });

          const drawingsApi = TestBed.inject(DrawingsApi);
          drawingsApi.drawingOverlays$ = of([
            { initialDrawingId: '123456', revisedDrawingId: '5779877' },
          ] as DrawingOverlay[]);
          const drawingCompareConfig = {
            originalDrawing: {
              id: '123456',
              transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
              imagePath: 'Original_Test_Path',
              pngPath: 'PNG_Path_Original',
            },
            revisedDrawing: {
              id: '5779877',
              imagePath: 'Revised_Test_path',
              pngPath: 'PNG_Path_Revised',
            },
          } as DrawingCompareConfig;
          drawingCompareFacade.drawingCompareConfig = signal(drawingCompareConfig);
          createComponent();
          component.currentMatrix = { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 };
          component.estimateId = 'EST_123456';
          component.modal = <any>{
            instance: {
              hide() {},
            },
          };
          jest.spyOn(component.modal.instance, 'hide');
          jest.spyOn(drawingsApi, 'replaceDrawingOverlay');

          component.modalCallback({ input: 'Test Overlay' });
          const overlayResult = {
            id: null,
            name: 'Test Overlay',
            estimateId: 'EST_123456',
            initialDrawingId: '123456',
            initialDrawingPath: 'Original_Test_Path',
            initialDrawingMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
            initialDrawingColor: '#A10000',
            initialDrawingTransparency: 0,
            revisedDrawingId: '5779877',
            revisedDrawingPath: 'Revised_Test_path',
            revisedDrawingMatrix: { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 },
            revisedDrawingColor: '#012394',
            revisedDrawingTransparency: 0,
          };

          expect(confirmationDialog.customDialog).toHaveBeenCalledWith({
            isCloseDisabled: false,
            dialogHeight: 'auto',
            dialogMinHeight: '120px',
            dialogWidth: 'auto',
            message: 'sharedDrawingCompareFeature.alignment.deleteExistingOverlayMessage',
            primaryButtonText: 'sharedDrawingCompareFeature.alignment.scaleChangeNotification.okButton',
            secondaryButtonText: 'sharedDrawingCompareFeature.alignment.scaleChangeNotification.cancelButton',
          });
          expect(drawingsApi.replaceDrawingOverlay).toHaveBeenCalledWith(overlayResult);
          expect(component.modal.instance.hide).toHaveBeenCalled();
        });

        it(`should show a confirmation message to the user explaing that an overlay already exists and will be deleted
        - on cancel not save a new overlay`, () => {
          const confirmationDialog: MepDialogService = TestBed.inject(MepDialogService);
          const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
          jest.spyOn(confirmationDialog, 'customDialog').mockReturnValue({ afterClosed$: of(false) });

          const drawingsApi = TestBed.inject(DrawingsApi);
          drawingsApi.drawingOverlays$ = of([
            { initialDrawingId: '123456', revisedDrawingId: '5779877' },
          ] as DrawingOverlay[]);
          const drawingCompareConfig = {
            originalDrawing: {
              id: '123456',
              transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
              imagePath: 'Original_Test_Path',
              pngPath: 'PNG_Path_Original',
            },
            revisedDrawing: {
              id: '5779877',
              imagePath: 'Revised_Test_path',
              pngPath: 'PNG_Path_Revised',
            },
          } as DrawingCompareConfig;
          drawingCompareFacade.drawingCompareConfig = signal(drawingCompareConfig);
          createComponent();
          component.currentMatrix = { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 };
          component.estimateId = 'EST_123456';
          component.modal = <any>{
            instance: {
              hide() {},
            },
          };
          jest.spyOn(component.modal.instance, 'hide');
          jest.spyOn(drawingsApi, 'replaceDrawingOverlay');

          component.modalCallback({ input: 'Test Overlay' });
          const overlayResult = {
            id: null,
            name: 'Test Overlay',
            estimateId: 'EST_123456',
            initialDrawingId: '123456',
            initialDrawingPath: 'Original_Test_Path',
            initialDrawingMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
            initialDrawingColor: '#A10000',
            initialDrawingTransparency: 0,
            revisedDrawingId: '5779877',
            revisedDrawingPath: 'Revised_Test_path',
            revisedDrawingMatrix: { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 },
            revisedDrawingColor: '#012394',
            revisedDrawingTransparency: 0,
          };

          expect(confirmationDialog.customDialog).toHaveBeenCalledWith({
            isCloseDisabled: false,
            dialogHeight: 'auto',
            dialogMinHeight: '120px',
            dialogWidth: 'auto',
            message: 'sharedDrawingCompareFeature.alignment.deleteExistingOverlayMessage',
            primaryButtonText: 'sharedDrawingCompareFeature.alignment.scaleChangeNotification.okButton',
            secondaryButtonText: 'sharedDrawingCompareFeature.alignment.scaleChangeNotification.cancelButton',
          });
          expect(drawingsApi.replaceDrawingOverlay).not.toHaveBeenCalledWith(overlayResult);
          expect(component.modal.instance.hide).toHaveBeenCalled();
        });
      });

      it('should save using the pngPath if no imagePath is available', () => {
        const drawingsApi = TestBed.inject(DrawingsApi);
        const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
        drawingsApi.drawingOverlays$ = of([]);
        const drawingCompareConfig = {
          originalDrawing: {
            id: '123456',
            transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
            imagePath: '',
            pngPath: 'PNG_Path_Original',
          },
          revisedDrawing: {
            id: '5779877',
            imagePath: '',
            pngPath: 'PNG_Path_Revised',
          },
        } as DrawingCompareConfig;
        drawingCompareFacade.drawingCompareConfig = signal(drawingCompareConfig);
        createComponent();
        component.currentMatrix = { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 };
        component.estimateId = 'EST_123456';
        component.modal = <any>{
          instance: {
            hide() {},
          },
        };
        jest.spyOn(component.modal.instance, 'hide');
        jest.spyOn(drawingsApi, 'saveDrawingOverlay');

        component.modalCallback({ input: 'Test Overlay' });
        const overlayResult = {
          id: null,
          name: 'Test Overlay',
          estimateId: 'EST_123456',
          initialDrawingId: '123456',
          initialDrawingPath: 'PNG_Path_Original',
          initialDrawingMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          initialDrawingColor: '#A10000',
          initialDrawingTransparency: 0,
          revisedDrawingId: '5779877',
          revisedDrawingPath: 'PNG_Path_Revised',
          revisedDrawingMatrix: { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 },
          revisedDrawingColor: '#012394',
          revisedDrawingTransparency: 0,
        };

        expect(drawingsApi.saveDrawingOverlay).toHaveBeenCalledWith(overlayResult, false);
        expect(component.modal.instance.hide).toHaveBeenCalled();
      });
    });

    describe('saveOverlaySubmitButtonIsEnabled', () => {
      it('should return false if input is null or only empty/whitespace', () => {
        createComponent();
        var test1 = component.saveOverlaySubmitButtonIsEnabled(null);
        var test2 = component.saveOverlaySubmitButtonIsEnabled('');
        var test3 = component.saveOverlaySubmitButtonIsEnabled('            ');

        expect(test1).toEqual(false);
        expect(test2).toEqual(false);
        expect(test3).toEqual(false);
      });

      it('should return true if input is not null or not only empty/whitespace', () => {
        createComponent();
        var test1 = component.saveOverlaySubmitButtonIsEnabled('null');
        var test2 = component.saveOverlaySubmitButtonIsEnabled('____');
        var test3 = component.saveOverlaySubmitButtonIsEnabled(' name trim front');
        var test4 = component.saveOverlaySubmitButtonIsEnabled('name trim end     ');

        expect(test1).toEqual(true);
        expect(test2).toEqual(true);
        expect(test3).toEqual(true);
        expect(test4).toEqual(true);
      });
    });
  });

  describe('onRealignDrawingOverlay', () => {
    it('should realign the existing overlay and deactivate drawing compare mode', () => {
      const drawingsApi = TestBed.inject(DrawingsApi);
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      jest.spyOn(drawingCompareFacade, 'realignDrawingDeactivated');

      const existingOverlay1 = {
        id: 'testId',
        name: 'Test Overlay',
        estimateId: 'EST_123',
        initialDrawingId: '123456',
        initialDrawingPath: 'PNG_Path_Original',
        initialDrawingMatrix: { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 },
        initialDrawingColor: '#A10000',
        initialDrawingTransparency: 0,
        revisedDrawingId: '5779877',
        revisedDrawingPath: 'PNG_Path_Revised',
        revisedDrawingMatrix: { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 },
        revisedDrawingColor: '#012394',
        revisedDrawingTransparency: 35,
      };

      const existingOverlay2 = {
        id: null,
        name: 'Test Overlay 2',
        estimateId: 'EST_123',
        initialDrawingId: '678910',
        initialDrawingPath: 'PNG_Path_Original',
        initialDrawingMatrix: { a: 1, b: 1, c: 1, d: 1, tx: 1, ty: 1 },
        initialDrawingColor: '#A10000',
        initialDrawingTransparency: 0,
        revisedDrawingId: '1234567',
        revisedDrawingPath: 'PNG_Path_Revised',
        revisedDrawingMatrix: { a: 1, b: 1, c: 1, d: 1, tx: 1, ty: 1 },
        revisedDrawingColor: '#012394',
        revisedDrawingTransparency: 35,
      };

      drawingsApi.drawingOverlays$ = of([existingOverlay1, existingOverlay2] as DrawingOverlay[]);
      drawingsApi.drawingsRealigned$ = of(true);

      const drawingCompareConfig = {
        originalDrawing: {
          id: '123456',
          estimateId: 'EST_123',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          imagePath: 'Original_Test_Path',
          pngPath: 'PNG_Path_Original',
        },
        revisedDrawing: {
          id: '5779877',
          estimateId: 'EST_123',
          imagePath: 'Revised_Test_path',
          pngPath: 'PNG_Path_Revised',
        },
      } as DrawingCompareConfig;

      drawingCompareFacade.drawingCompareConfig = signal(drawingCompareConfig);

      createComponent();
      component.currentMatrix = { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 };

      const realignDrawingOverlaySpy = jest.spyOn(drawingsApi, 'realignDrawingOverlay');
      const updateDrawingMatrixSpy = jest.spyOn(drawingsApi, 'updateDrawingMatrix');
      jest.spyOn(component, 'deactivateDrawingCompareMode');
      component.onRealignDrawingOverlay();

      const realignedOverlayResult = {
        id: 'testId',
        initialDrawingMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        revisedDrawingMatrix: { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 },
      };

      expect(realignDrawingOverlaySpy).toHaveBeenCalledWith(realignedOverlayResult);
      expect(updateDrawingMatrixSpy).toHaveBeenCalledWith(
        drawingCompareConfig.revisedDrawing.id,
        component.currentMatrix
      );
      expect(component.deactivateDrawingCompareMode).toHaveBeenCalledWith(null);
      expect(drawingCompareFacade.realignDrawingDeactivated).toHaveBeenCalled();
    });

    it('should NOT realign the existing overlay nor deactivate drawing compare mode if no existing overlay is found', () => {
      const drawingsApi = TestBed.inject(DrawingsApi);
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);

      const existingOverlay2 = {
        id: null,
        name: 'Test Overlay 2',
        estimateId: 'EST_123',
        initialDrawingId: '678910',
        initialDrawingPath: 'PNG_Path_Original',
        initialDrawingMatrix: { a: 1, b: 1, c: 1, d: 1, tx: 1, ty: 1 },
        initialDrawingColor: '#A10000',
        initialDrawingTransparency: 0,
        revisedDrawingId: '1234567',
        revisedDrawingPath: 'PNG_Path_Revised',
        revisedDrawingMatrix: { a: 1, b: 1, c: 1, d: 1, tx: 1, ty: 1 },
        revisedDrawingColor: '#012394',
        revisedDrawingTransparency: 35,
      };

      drawingsApi.drawingOverlays$ = of([existingOverlay2] as DrawingOverlay[]);
      drawingsApi.drawingsRealigned$ = of(false);

      const drawingCompareConfig = {
        originalDrawing: {
          id: '123456',
          estimateId: 'EST_123',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          imagePath: 'Original_Test_Path',
          pngPath: 'PNG_Path_Original',
        },
        revisedDrawing: {
          id: '5779877',
          estimateId: 'EST_123',
          imagePath: 'Revised_Test_path',
          pngPath: 'PNG_Path_Revised',
        },
      } as DrawingCompareConfig;

      createComponent();
      component.currentMatrix = { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 };
      drawingCompareFacade.drawingCompareConfig = signal(drawingCompareConfig);

      const realignDrawingOverlaySpy = jest.spyOn(drawingsApi, 'realignDrawingOverlay');
      const updateDrawingMatrixSpy = jest.spyOn(drawingsApi, 'updateDrawingMatrix');
      jest.spyOn(component, 'deactivateDrawingCompareMode');
      jest.spyOn(drawingCompareFacade, 'realignDrawingDeactivated');
      component.onRealignDrawingOverlay();

      expect(realignDrawingOverlaySpy).not.toHaveBeenCalled();
      expect(updateDrawingMatrixSpy).not.toHaveBeenCalled();
      expect(component.deactivateDrawingCompareMode).not.toHaveBeenCalled();
      expect(drawingCompareFacade.realignDrawingDeactivated).not.toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should call next on unsubscribe to terminate subscriptions', () => {
      createComponent();
      const subSpy = jest.spyOn(component.unsubscribe$, 'next');
      component.ngOnDestroy();
      expect(subSpy).toHaveBeenCalled();
    });

    it('should call versionDrawingsApi.disconnectVersionDrawingHub with the current estimateId', () => {
      createComponent();
      component.estimateId = 'mock-estimate-id';
      jest.spyOn(versionDrawingsApi, 'disconnectVersionDrawingHub');

      component.ngOnDestroy();

      expect(versionDrawingsApi.disconnectVersionDrawingHub).toHaveBeenCalledTimes(1);
      expect(versionDrawingsApi.disconnectVersionDrawingHub).toHaveBeenCalledWith('mock-estimate-id');
    });
  });
});
