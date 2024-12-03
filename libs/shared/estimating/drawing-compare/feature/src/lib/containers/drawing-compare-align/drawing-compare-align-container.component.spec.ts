import { signal } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationsConfig, AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  Annotation,
  AnnotationGroup,
  DrawingCompareConfig,
  DrawingCompareMode,
} from '@hcworkspace/shared/estimating/annotations/model';
import { ManualAlignStep } from '@hcworkspace/shared/estimating/drawing-compare/model';
import { DrawingsApi, VersionDrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { DrawingsApiService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { VersionDrawingRequest, VersionDrawingRequestStatus } from '@hcworkspace/shared/estimating/drawings/model';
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
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlagsApiService } from '@hcworkspace/shared/feature-flags/data-access';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoTestingModule } from '@ngneat/transloco';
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
  let annotationsApi: AnnotationsApi;
  let annotationsConfig: AnnotationsConfig;
  let annotationsFacade: AnnotationsFacade;
  let canvasManager: CanvasManager;
  let dialogService: MepDialogService;
  let drawingsApi: DrawingsApi;
  let estimatesApi: EstimatesApiService;
  let featureFlagsApi: FeatureFlagsApi;
  let keyboardShortcutConfig: GraphicalTakeoffKeyboardShortcutConfig;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let versionDrawingsApi: VersionDrawingsApi;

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

    annotationsApi = MockService(AnnotationsApi, {
      get currentAnnotation$() {
        return EMPTY;
      },
    });

    annotationsFacade = MockService(AnnotationsFacade);
    annotationsConfig = <any>{
      drawingCompareSettings: {
        drawingCompareFeatureCount: 1,
        drawingCompareFeaturePercent: 2,
      },
    };

    estimatesApi = MockService(EstimatesApiService, {
      selectedEstimateId$: of('selectedEstimate'),
    });

    resetMatrixSpy = jest.spyOn(annotationsFacade, 'resetDrawingCompareMatrix');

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
    });

    versionDrawingsApi = {
      disconnectVersionDrawingHub(estimateId: string) {},
      orchestrateCopyAnnotations(versionDrawingRequests: VersionDrawingRequest[]) {},
      orchestrateCopyAnnotationsToNewDrawingsCompleted() {},
      orchestrateCopyAnnotationsToNewDrawingsCanceled(correlationIds: string[], estimateId: string) {},
      requestsInProgress$: EMPTY,
    } as VersionDrawingsApi;

    featureFlagsApi = MockService(FeatureFlagsApiService, {
      getFlagStatus() {
        return signal(false);
      },
    });

    keyboardShortcutConfig = MockService(GraphicalTakeoffKeyboardShortcutConfig, {
      undo: { description: 'undo' } as KeyboardShortcutData,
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
        DrawingCompareAlignContainerComponent,
        MockComponent(CompareDrawingsToolbarComponent),
        MockComponent(CanvasComponent),
        MockComponent(CanvasLayoutComponent),
        MockComponent(CanvasNavigationToolbarComponent),
        MockComponent(KeyboardShortcutsComponent),
      ],
      providers: [
        DrawingCompareSnackbarService,
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: AnnotationsConfig, useValue: annotationsConfig },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: DrawingCompareSnackbarService, useValue: drawingCompareSnackbarService },
        { provide: MepDialogService, useValue: dialogService },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: GraphicalTakeoffKeyboardShortcutConfig, useValue: keyboardShortcutConfig },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        { provide: VersionDrawingsApi, useValue: versionDrawingsApi },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    annotationsFacade.drawingCompareMatrix$ = of();
    annotationsFacade.isDrawingAlignError$ = of(false);

    fixture = undefined;
    component = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(DrawingCompareAlignContainerComponent);
    component = fixture.componentInstance;
    component.drawingCompareConfig = <any>{ originalDrawing: { name: 'abc' }, revisedDrawing: { name: 'def' } };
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

    it('should cancel manual align when cancel run success', () => {
      const cancelRunSuccess$ = new Subject<CancelRunData>();
      jest.spyOn(sharedGraphicalTakeoffApi, 'cancelRunSuccess$', 'get').mockReturnValue(cancelRunSuccess$);
      jest.spyOn(canvasManager, 'resetDrawingCompare');
      jest.spyOn(annotationsFacade, 'automaticallyAlignDrawings');

      createComponent();
      jest.spyOn(component.toggleSpinner, 'emit');

      cancelRunSuccess$.next({} as CancelRunData);

      expect(component.toggleSpinner.emit).toHaveBeenCalledWith(true);
      expect(drawingCompareSnackbarService.hideAllSnackbars).toHaveBeenCalled();
      expect(canvasManager.resetDrawingCompare).toHaveBeenCalled();
      expect(component.isInManualAlignMode).toEqual(false);
      expect(component.manualAlignStep1Annotations).toEqual([]);
      expect(component.manualAlignStep2Annotations).toEqual([]);
      expect(component.isNextBtnDisabled).toEqual(true);
      expect(component.manualAlignStep).toEqual(null);
      expect(annotationsFacade.automaticallyAlignDrawings).toHaveBeenCalledWith(
        component.drawingCompareConfig.originalDrawing.pngPath,
        component.drawingCompareConfig.revisedDrawing.pngPath,
        annotationsConfig.drawingCompareSettings.drawingCompareFeatureCount,
        annotationsConfig.drawingCompareSettings.drawingCompareFeaturePercent,
        null,
        -component.drawingCompareConfig.originalDrawing.rotation
      );
    });

    describe('manual align steps', () => {
      let currentAnnotationGroupSubject: Subject<AnnotationGroup>;
      let annotationGroup: AnnotationGroup;

      beforeEach(() => {
        currentAnnotationGroupSubject = new Subject<AnnotationGroup>();
        jest
          .spyOn(annotationsApi, 'currentAnnotation$', 'get')
          .mockReturnValue(currentAnnotationGroupSubject.asObservable());

        annotationGroup = {
          annotations: [{ id: '1' } as Annotation, { id: '2' } as Annotation],
        } as AnnotationGroup;
      });

      describe('when values are invalid', () => {
        it('should not set annotation values or enable next buttons when there is no valid manualAlignStep', () => {
          createComponent().manualAlignStep = null;

          currentAnnotationGroupSubject.next(null);

          expect(component.manualAlignStep1Annotations).toEqual([]);
          expect(component.manualAlignStep2Annotations).toEqual([]);
          expect(component.isNextBtnDisabled).toBe(true);
        });
      });

      describe('when in manual align step 1', () => {
        it('should store the reference point annotations from step 1', () => {
          createComponent().manualAlignStep = ManualAlignStep.step1;

          currentAnnotationGroupSubject.next(annotationGroup);

          expect(component.manualAlignStep1Annotations.length).toBe(2);
          expect(component.manualAlignStep1Annotations).toEqual(annotationGroup.annotations);
        });

        it('should store an empty array if annotations from step 1 are falsy', () => {
          createComponent().manualAlignStep = ManualAlignStep.step1;
          currentAnnotationGroupSubject.next({ annotations: null } as AnnotationGroup);

          expect(component.manualAlignStep1Annotations.length).toBe(0);
          expect(component.manualAlignStep1Annotations).toEqual([]);
        });

        it('should enable the next button to proceed to step 2 if there are two annotations', () => {
          createComponent().manualAlignStep = ManualAlignStep.step1;

          currentAnnotationGroupSubject.next(annotationGroup);

          expect(component.isNextBtnDisabled).toBe(false);
        });

        it('should NOT enable the next button to proceed to step 2 if there are not two annotations', () => {
          createComponent().manualAlignStep = ManualAlignStep.step1;

          currentAnnotationGroupSubject.next({ annotations: [{ id: '1' } as Annotation] } as AnnotationGroup);

          expect(component.isNextBtnDisabled).toBe(true);
        });
      });

      describe('when in manual align step 2', () => {
        it('should store the reference point annotations from step 2', () => {
          createComponent().manualAlignStep = ManualAlignStep.step2;

          currentAnnotationGroupSubject.next(annotationGroup);

          expect(component.manualAlignStep2Annotations.length).toBe(2);
          expect(component.manualAlignStep2Annotations).toEqual(annotationGroup.annotations);
        });

        it('should store an empty array if annotations from step 2 are falsy', () => {
          createComponent().manualAlignStep = ManualAlignStep.step2;
          currentAnnotationGroupSubject.next({ annotations: null } as AnnotationGroup);

          expect(component.manualAlignStep2Annotations.length).toBe(0);
          expect(component.manualAlignStep2Annotations).toEqual([]);
          expect(component.isNextBtnDisabled).toBe(true);
        });
        it('should enable the next button to proceed beyond step 2 if there are two annotations', () => {
          createComponent().manualAlignStep = ManualAlignStep.step2;

          currentAnnotationGroupSubject.next(annotationGroup);

          expect(component.isNextBtnDisabled).toBe(false);
        });

        it('should NOT enable the next button to proceed beyond step 2 if there are not two annotations', () => {
          createComponent().manualAlignStep = ManualAlignStep.step2;

          currentAnnotationGroupSubject.next({ annotations: [{ id: '1' } as Annotation] } as AnnotationGroup);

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
        createComponent();
        component.drawingCompareConfig = <any>{
          originalDrawing: { name: 'abc', hasAnnotations: testCase.hasAnnotationsOriginal },
          revisedDrawing: {
            name: 'def',
            hasAnnotations: testCase.hasAnnotationsRevised,
            versionNumber: testCase.revisedVersionNumber,
          },
        };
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
        jest.spyOn(drawingsApi, 'refreshDrawings');
        jest.spyOn(versionDrawingsApi, 'orchestrateCopyAnnotationsToNewDrawingsCompleted');
        jest
          .spyOn(featureFlagsApi, 'getFlagStatus')
          .mockImplementation((flag) => signal(flag === 'TruEst_LC_DrawingVersioningSaga' ? true : false));
        createComponent();

        component.estimateId = 'Est_1234';
        component.refreshDrawingsInProgress = false;
        component.drawingCompareConfig = <any>{
          originalDrawing: { id: '123456' },
          revisedDrawing: { id: '5779877' },
        };

        versionDrawingsApi.requestsInProgress$ = of([
          <any>{
            status: VersionDrawingRequestStatus.CompletedSuccessfully,
            originalDrawingId: '123456',
          },
        ]);

        component.ngOnInit();
        fixture.detectChanges();

        expect(component.refreshDrawingsInProgress).toBe(true);
        expect(drawingsApi.refreshDrawings).toHaveBeenCalledWith('Est_1234');
        expect(versionDrawingsApi.orchestrateCopyAnnotationsToNewDrawingsCompleted).toHaveBeenCalled();
      });

      it(`should not refresh the drawings state and deactivate Drawing Compare Mode if featureDrawingVersioningSagaEnabled is true
        but the version drawing request completed with errors but still and clear the requests in progress`, () => {
        const versionDrawingsApi = TestBed.inject(VersionDrawingsApi);
        const drawingsApi = TestBed.inject(DrawingsApi);
        jest
          .spyOn(featureFlagsApi, 'getFlagStatus')
          .mockImplementation((flag) => signal(flag === 'TruEst_LC_DrawingVersioningSaga' ? true : false));
        createComponent();
        jest.spyOn(drawingsApi, 'refreshDrawings');
        jest.spyOn(component, 'deactivateDrawingCompareMode').mockReturnValue();
        jest.spyOn(drawingsApi, 'selectDrawing').mockReturnValue();
        jest.spyOn(versionDrawingsApi, 'orchestrateCopyAnnotationsToNewDrawingsCompleted');

        component.estimateId = 'Est_1234';
        component.drawingCompareConfig = <any>{
          originalDrawing: { id: '123456' },
          revisedDrawing: { id: '5779877' },
        };

        versionDrawingsApi.requestsInProgress$ = of([
          <any>{
            status: VersionDrawingRequestStatus.Failed,
            originalDrawingId: '123456',
          },
        ]);

        component.ngOnInit();
        fixture.detectChanges();

        expect(drawingsApi.refreshDrawings).not.toHaveBeenCalled();
        expect(drawingsApi.selectDrawing).toHaveBeenCalledWith('123456');
        expect(component.deactivateDrawingCompareMode).toHaveBeenCalledWith(false);
        expect(versionDrawingsApi.orchestrateCopyAnnotationsToNewDrawingsCompleted).toHaveBeenCalled();
      });

      it('should not refresh the drawings state if featureDrawingVersioningSagaEnabled is false and a version drawing request completed successfully', () => {
        const versionDrawingsApi = TestBed.inject(VersionDrawingsApi);
        const drawingsApi = TestBed.inject(DrawingsApi);
        jest.spyOn(drawingsApi, 'refreshDrawings');
        jest
          .spyOn(featureFlagsApi, 'getFlagStatus')
          .mockImplementation((flag) => signal(flag === 'TruEst_LC_DrawingVersioningSaga' ? false : true));
        createComponent();

        versionDrawingsApi.requestsInProgress$ = of([
          <any>{
            status: VersionDrawingRequestStatus.CompletedSuccessfully,
            originalDrawingId: '123456',
            estimatedId: 'Est_1234',
          },
        ]);

        component.ngOnInit();
        fixture.detectChanges();

        expect(drawingsApi.refreshDrawings).not.toHaveBeenCalled();
      });

      it(`should select the new drawing version and deactivate Drawing Compare mode if featureDrawingVersioningSagaEnabled is true
        and a version drawing request completed successfully and the drawings have been refreshed`, () => {
        const versionDrawingsApi = TestBed.inject(VersionDrawingsApi);
        const drawingsApi = TestBed.inject(DrawingsApi);
        const allActiveDrawingsSubject = new Subject<any>();
        drawingsApi.allActiveDrawings$ = allActiveDrawingsSubject.asObservable();
        jest
          .spyOn(featureFlagsApi, 'getFlagStatus')
          .mockImplementation((flag) => signal(flag === 'TruEst_LC_DrawingVersioningSaga' ? true : false));
        createComponent();
        component.estimateId = 'Est_1234';
        component.drawingCompareConfig = <any>{
          originalDrawing: { id: '123456' },
          revisedDrawing: { id: '5779877' },
        };

        jest.spyOn(component, 'deactivateDrawingCompareMode').mockReturnValue();
        jest.spyOn(drawingsApi, 'selectDrawing').mockReturnValue();

        versionDrawingsApi.requestsInProgress$ = of([
          <any>{
            status: VersionDrawingRequestStatus.CompletedSuccessfully,
            originalDrawingId: '',
            estimatedId: '',
          },
        ]);

        component.refreshDrawingsInProgress = true;
        component.ngOnInit();
        fixture.detectChanges();
        allActiveDrawingsSubject.next([]);
        allActiveDrawingsSubject.next([<any>{ id: 'Est_1234' }]);

        expect(component.refreshDrawingsInProgress).toBe(false);
        expect(drawingsApi.selectDrawing).toHaveBeenCalledTimes(1);
        expect(drawingsApi.selectDrawing).toHaveBeenCalledWith('123456');
        expect(component.deactivateDrawingCompareMode).toHaveBeenCalledTimes(1);
        expect(component.deactivateDrawingCompareMode).toHaveBeenCalledWith(true);
      });

      it(`should do nothing if featureDrawingVersioningSagaEnabled is true and a version drawing request is still in progress`, () => {
        const versionDrawingsApi = TestBed.inject(VersionDrawingsApi);
        const drawingsApi = TestBed.inject(DrawingsApi);
        jest.spyOn(drawingsApi, 'refreshDrawings');
        jest.spyOn(versionDrawingsApi, 'orchestrateCopyAnnotationsToNewDrawingsCompleted');
        jest
          .spyOn(featureFlagsApi, 'getFlagStatus')
          .mockImplementation((flag) => signal(flag === 'TruEst_LC_DrawingVersioningSaga' ? true : false));
        createComponent();
        component.estimateId = 'Est_1234';
        component.drawingCompareConfig = <any>{
          originalDrawing: { id: '123456' },
          revisedDrawing: { id: '5779877' },
        };

        versionDrawingsApi.requestsInProgress$ = of([
          <any>{
            status: null,
            originalDrawingId: '123456',
          },
        ]);

        component.ngOnInit();
        fixture.detectChanges();

        expect(drawingsApi.refreshDrawings).not.toHaveBeenCalled();
        expect(versionDrawingsApi.orchestrateCopyAnnotationsToNewDrawingsCompleted).not.toHaveBeenCalled();
      });
    });

    describe('drawingCompareMatrix$ subscribe', () => {
      it('should call loadDrawingsForCompare when the matrix in state changes', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        const annotationsFacade = TestBed.inject(AnnotationsFacade);
        jest.spyOn(canvasManager, 'loadDrawingsForCompare').mockReturnValue(Promise.resolve(true));

        createComponent();
        component.drawingCompareMode = DrawingCompareMode.manual;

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

        const drawingCompareConfig = <any>{
          originalDrawing: { id: '123456' },
          revisedDrawing: { id: '5779877' },
        };

        annotationsFacade.drawingCompareMatrix$ = of(<any>{}, drawingCompareMatrix);
        component.drawingCompareConfig = drawingCompareConfig;

        component.ngOnInit();

        expect(canvasManager.loadDrawingsForCompare).toHaveBeenCalledWith(drawingCompareConfig, resultMatrix);
        expect(component.currentMatrix).toEqual(resultMatrix);
      });

      it('should invert the positive and negative skews of teh returned matrix and the drawing compare mode is manual', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        const annotationsFacade = TestBed.inject(AnnotationsFacade);
        jest.spyOn(canvasManager, 'loadDrawingsForCompare').mockReturnValue(Promise.resolve(true));

        createComponent();
        component.drawingCompareMode = DrawingCompareMode.manual;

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

        const drawingCompareConfig = <any>{
          originalDrawing: { id: '123456' },
          revisedDrawing: { id: '5779877' },
        };

        annotationsFacade.drawingCompareMatrix$ = of(<any>{}, returnedMatrix);
        component.drawingCompareConfig = drawingCompareConfig;

        component.ngOnInit();

        expect(canvasManager.loadDrawingsForCompare).toHaveBeenCalledWith(drawingCompareConfig, expectedMatrix);
        expect(component.currentMatrix).toEqual(expectedMatrix);
      });

      it('should not invert the positive and negative skews of thh returned matrix if the drawing compare mode is automatic', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        const annotationsFacade = TestBed.inject(AnnotationsFacade);
        jest.spyOn(canvasManager, 'loadDrawingsForCompare').mockReturnValue(Promise.resolve(true));

        createComponent();
        component.drawingCompareMode = DrawingCompareMode.auto;

        const returnedMatrix = {
          a: 5.456,
          b: -456,
          c: 123,
          d: 5.456,
          tx: 78.123456,
          ty: 52.789123,
        };

        const drawingCompareConfig = <any>{
          originalDrawing: { id: '123456' },
          revisedDrawing: { id: '5779877' },
        };

        annotationsFacade.drawingCompareMatrix$ = of(<any>{}, returnedMatrix);
        component.drawingCompareConfig = drawingCompareConfig;

        component.ngOnInit();

        expect(canvasManager.loadDrawingsForCompare).toHaveBeenCalledWith(drawingCompareConfig, returnedMatrix);
        expect(component.currentMatrix).toEqual(returnedMatrix);
      });

      it('should set the current matrix to default (no transformation) if the matrix in state is a blank object', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        const annotationsFacade = TestBed.inject(AnnotationsFacade);
        jest.spyOn(canvasManager, 'loadDrawingsForCompare').mockReturnValue(Promise.resolve(true));
        createComponent();
        component.drawingCompareMode = DrawingCompareMode.manual;

        const returnedMatrix = {};

        const drawingCompareConfig = <any>{
          originalDrawing: { id: '123456' },
          revisedDrawing: { id: '5779877' },
        };

        annotationsFacade.drawingCompareMatrix$ = of(<any>{}, returnedMatrix);
        component.drawingCompareConfig = drawingCompareConfig;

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
        const annotationsFacade = TestBed.inject(AnnotationsFacade);
        jest.spyOn(canvasManager, 'loadDrawingsForCompare').mockReturnValue(Promise.resolve(true));

        const returnedMatrix = {};

        const drawingCompareConfig = <any>{
          originalDrawing: { id: '123456' },
          revisedDrawing: { id: '5779877' },
        };

        annotationsFacade.drawingCompareMatrix$ = of(<any>{}, returnedMatrix);
        createComponent();
        component.drawingCompareConfig = drawingCompareConfig;
        component.drawingCompareMode = DrawingCompareMode.auto;

        component.ngOnInit();

        expect(drawingCompareSnackbarService.toggleAutoAlignSuccess).toHaveBeenCalledWith(true);
      });

      it('should display a snackbar for manual alignment success', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        const annotationsFacade = TestBed.inject(AnnotationsFacade);
        jest.spyOn(canvasManager, 'loadDrawingsForCompare').mockReturnValue(Promise.resolve(true));

        const returnedMatrix = {};

        const drawingCompareConfig = <any>{
          originalDrawing: { id: '123456' },
          revisedDrawing: { id: '5779877' },
          realignMode: false,
        };

        annotationsFacade.drawingCompareMatrix$ = of(<any>{}, returnedMatrix);
        createComponent();
        component.drawingCompareConfig = drawingCompareConfig;
        component.drawingCompareMode = DrawingCompareMode.manual;

        component.ngOnInit();

        expect(drawingCompareSnackbarService.toggleManualAlignSuccess).toHaveBeenCalledWith(true);
        expect(drawingCompareSnackbarService.toggleRealignSuccess).not.toHaveBeenCalledWith(true);
      });

      it('should display a snackbar for realign success', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        const annotationsFacade = TestBed.inject(AnnotationsFacade);

        const returnedMatrix = {};

        const drawingCompareConfig = <any>{
          originalDrawing: { id: '123456' },
          revisedDrawing: { id: '5779877' },
          realignMode: true,
        };

        jest.spyOn(canvasManager, 'loadDrawingsForCompare').mockReturnValue(Promise.resolve(true));
        annotationsFacade.drawingCompareMatrix$ = of(<any>{}, returnedMatrix);
        createComponent();
        component.drawingCompareConfig = drawingCompareConfig;
        component.drawingCompareMode = DrawingCompareMode.manual;

        component.ngOnInit();

        expect(drawingCompareSnackbarService.toggleRealignSuccess).toHaveBeenCalledWith(true);
        expect(drawingCompareSnackbarService.toggleManualAlignSuccess).not.toHaveBeenCalledWith(true);
      });

      it('should NOT display a snackbar if not valid drawing compare mode', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        const annotationsFacade = TestBed.inject(AnnotationsFacade);
        jest.spyOn(canvasManager, 'loadDrawingsForCompare').mockReturnValue(Promise.resolve(true));

        const returnedMatrix = {};

        const drawingCompareConfig = <any>{
          originalDrawing: { id: '123456' },
          revisedDrawing: { id: '5779877' },
        };

        createComponent();
        annotationsFacade.drawingCompareMatrix$ = of(<any>{}, returnedMatrix);
        component.drawingCompareConfig = drawingCompareConfig;
        component.drawingCompareMode = null;

        component.ngOnInit();

        expect(drawingCompareSnackbarService.toggleAutoAlignSuccess).not.toHaveBeenCalled();
        expect(drawingCompareSnackbarService.toggleManualAlignSuccess).not.toHaveBeenCalled();
        expect(drawingCompareSnackbarService.toggleRealignSuccess).not.toHaveBeenCalled();
      });
    });

    it('should NOT display a snackbar if isDrawingAlignError is true', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      jest.spyOn(canvasManager, 'loadDrawingsForCompare');

      const returnedMatrix = {};

      const drawingCompareConfig = <any>{
        originalDrawing: { id: '123456' },
        revisedDrawing: { id: '5779877' },
      };

      annotationsFacade.drawingCompareMatrix$ = of(<any>{}, returnedMatrix);
      annotationsFacade.isDrawingAlignError$ = of(true);
      createComponent();
      component.drawingCompareConfig = drawingCompareConfig;
      component.drawingCompareMode = DrawingCompareMode.auto;

      component.ngOnInit();

      expect(drawingCompareSnackbarService.toggleAutoAlignSuccess).not.toHaveBeenCalled();
      expect(drawingCompareSnackbarService.toggleManualAlignSuccess).not.toHaveBeenCalled();
      expect(drawingCompareSnackbarService.toggleRealignSuccess).not.toHaveBeenCalled();
    });

    it('should call automaticallyAlignDrawing on annotationsFacade', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const alignSpy = jest.spyOn(annotationsFacade, 'automaticallyAlignDrawings');
      createComponent();
      const manualAlignSpy = jest.spyOn(component, 'onActivateManualAlignMode');
      const annotationsConfig = TestBed.inject(AnnotationsConfig);
      annotationsConfig.drawingCompareSettings = {
        drawingCompareAutoURI: 'testAuto',
        drawingCompareManualURI: 'testManual',
        drawingCompareFeatureCount: 1,
        drawingCompareFeaturePercent: 2,
      };
      component.drawingCompareConfig = {
        originalDrawing: {
          pngPath: 'original',
          rotation: -270,
        } as any,
        revisedDrawing: {
          pngPath: 'revised',
        } as any,
        realignMode: false,
      };

      component.ngOnInit();

      expect(alignSpy).toHaveBeenCalledWith('original', 'revised', 1, 2, null, 270);
      expect(manualAlignSpy).not.toHaveBeenCalled();
    });

    it('should set realign matrix and activate manual align mode if realignMode is true', fakeAsync(() => {
      createComponent();
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const autoAlignSpy = jest.spyOn(annotationsFacade, 'automaticallyAlignDrawings');
      const manualAlignSpy = jest.spyOn(component, 'onActivateManualAlignMode');
      const drawingCompareConfig = <any>{
        originalDrawing: { name: 'abc' },
        revisedDrawing: { name: 'def' },
        realignMode: true,
      };

      const resultMatrix = {
        a: 1,
        b: 0,
        c: 0,
        d: 1,
        tx: 0,
        ty: 0,
      };

      jest.spyOn(canvasManager, 'loadDrawingsForCompare').mockReturnValue(Promise.resolve(true));
      component.drawingCompareConfig = drawingCompareConfig;
      component.ngOnInit();

      fixture.whenStable().then(() => {
        expect(manualAlignSpy).toHaveBeenCalled();
        expect(component.currentMatrix).toEqual(resultMatrix);
      });

      expect(component.isInManualAlignMode).toBe(true);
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
        message: 'sharedAnnotations.drawingCompare.completeMsg',
      });
    });

    it('should emit deactivate drawing compare event with failure message if drawing compare fails', () => {
      createComponent();
      jest.spyOn(component.deactivateDrawingCompare, 'emit');

      component.deactivateDrawingCompareMode(false);

      expect(component.deactivateDrawingCompare.emit).toHaveBeenCalledWith({
        success: false,
        message: 'sharedAnnotations.drawingCompare.failedMsg',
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
      expect(component.manualAlignStep1Annotations).toEqual([]);
      expect(component.manualAlignStep2Annotations).toEqual([]);
      expect(component.snackbarService.hideAllSnackbars).toHaveBeenCalled();
      expect(component.snackbarService.toggleManualAlignStepOne).toHaveBeenCalledWith(true);
      expect(component.manualAlignStep).toEqual(ManualAlignStep.step1);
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
      createComponent();
      const onActivateStep2ManualAlignModeSpy = jest.spyOn(component, 'onActivateStep2ManualAlignMode');

      component.manualAlignStep = ManualAlignStep.step1;
      component.onManualAlignNextClick();

      expect(onActivateStep2ManualAlignModeSpy).toHaveBeenCalled();
    });

    it('should call onManualAlignmentComplete() if on step 2 of manual align mode', () => {
      createComponent();
      const onManualAlignmentCompleteSpy = jest.spyOn(component, 'onManualAlignmentComplete').mockReturnValue();

      component.manualAlignStep = ManualAlignStep.step2;
      component.onManualAlignNextClick();

      expect(onManualAlignmentCompleteSpy).toHaveBeenCalled();
    });
  });

  describe('onActivateStep2ManualAlignMode()', () => {
    it('should set manualAlignmentStep to step2 and activate step 2 of manual align mode', () => {
      createComponent();
      jest.spyOn(canvasManager, 'activateStep2ManualAlignmentMode');

      component.onActivateStep2ManualAlignMode();

      expect(canvasManager.activateStep2ManualAlignmentMode).toHaveBeenCalled();
      expect(component.manualAlignStep).toBe(ManualAlignStep.step2);
      expect(drawingCompareSnackbarService.toggleManualAlignStepOne).toHaveBeenCalledWith(false);
      expect(drawingCompareSnackbarService.toggleManualAlignStepTwo).toHaveBeenCalledWith(true);
    });
  });

  describe('onCancelDrawingCompareMode()', () => {
    it('should deactivate drawing compare by calling deactivateDrawingCompareMode()', () => {
      createComponent();
      const deactivateSpy = jest.spyOn(component, 'deactivateDrawingCompareMode');

      component.onCancelDrawingCompareMode();

      expect(deactivateSpy).toHaveBeenCalledWith(null);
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
      createComponent();
      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(component.toggleSpinner, 'emit');
      jest.spyOn(canvasManager, 'resetDrawingCompare');
      jest.spyOn(component, 'automaticallyAlignDrawings');
      jest.spyOn(component, 'onCancelDrawingCompareMode');
      const drawingConfig = {
        originalDrawing: { name: 'abc' },
        revisedDrawing: { name: 'def' },
        realignMode: false,
      } as DrawingCompareConfig;

      component.drawingCompareConfig = drawingConfig;
      component.drawingCompareMode = DrawingCompareMode.manual;
      component.isInManualAlignMode = true;
      component.manualAlignStep1Annotations = <any>[{ id: '1234' }];
      component.manualAlignStep2Annotations = <any>[{ id: '15678' }];
      component.isNextBtnDisabled = false;
      component.manualAlignStep = ManualAlignStep.step2;

      component.cancelManualAlignMode();

      expect(component.automaticallyAlignDrawings).toHaveBeenCalled();
      expect(component.toggleSpinner.emit).toHaveBeenCalledWith(true);
      expect(component.snackbarService.hideAllSnackbars).toHaveBeenCalled();
      expect(canvasManager.resetDrawingCompare).toHaveBeenCalled();
      expect(component.manualAlignStep1Annotations).toEqual([]);
      expect(component.manualAlignStep2Annotations).toEqual([]);
      expect(component.isInManualAlignMode).toBe(false);
      expect(component.isNextBtnDisabled).toBe(true);
      expect(component.manualAlignStep).toBeNull();
      expect(component.drawingCompareMode).toEqual(DrawingCompareMode.auto);
      expect(component.onCancelDrawingCompareMode).not.toHaveBeenCalled();
    });

    it('should reset manual alignment values and call onCancelDrawingCompareMode if in realignMode', () => {
      createComponent();
      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(component.toggleSpinner, 'emit');
      jest.spyOn(canvasManager, 'resetDrawingCompare');
      jest.spyOn(component, 'automaticallyAlignDrawings');
      jest.spyOn(component, 'onCancelDrawingCompareMode');
      const drawingConfig = {
        originalDrawing: { name: 'abc' },
        revisedDrawing: { name: 'def' },
        realignMode: true,
      } as DrawingCompareConfig;

      component.drawingCompareConfig = drawingConfig;
      component.drawingCompareMode = DrawingCompareMode.manual;
      component.isInManualAlignMode = true;
      component.manualAlignStep1Annotations = <any>[{ id: '1234' }];
      component.manualAlignStep2Annotations = <any>[{ id: '15678' }];
      component.isNextBtnDisabled = false;
      component.manualAlignStep = ManualAlignStep.step2;

      component.cancelManualAlignMode();

      expect(component.automaticallyAlignDrawings).not.toHaveBeenCalled();
      expect(component.toggleSpinner.emit).toHaveBeenCalledWith(true);
      expect(component.snackbarService.hideAllSnackbars).toHaveBeenCalled();
      expect(canvasManager.resetDrawingCompare).toHaveBeenCalled();
      expect(component.manualAlignStep1Annotations).toEqual([]);
      expect(component.manualAlignStep2Annotations).toEqual([]);
      expect(component.isInManualAlignMode).toBe(false);
      expect(component.isNextBtnDisabled).toBe(true);
      expect(component.manualAlignStep).toBeNull();
      expect(component.drawingCompareMode).not.toEqual(DrawingCompareMode.auto);
      expect(component.onCancelDrawingCompareMode).toHaveBeenCalled();
    });
  });

  describe('onToolSelected', () => {
    it('should set the activeCommand on tool selection', () => {
      const command = <any>{ id: 'canvasToolPan', executeImmediately: true };

      createComponent();
      component.onToolSelected(command);

      expect(component.activeCommand).toEqual(command);
    });

    it('should do nothing if the command is falsy', () => {
      createComponent();
      const oldActiveCommand = <any>{ executeImmediately: true };
      component.activeCommand = oldActiveCommand;

      component.onToolSelected(null);

      expect(component.activeCommand).toEqual(oldActiveCommand);
    });
  });

  describe('onNotifyUser', () => {
    let mockNotifyEvent;
    let spinnerSpy;
    beforeEach(() => {
      mockNotifyEvent = {
        name: 'abc123',
      };
      createComponent();
      component.manualAlignStep = null;
      component.manualAlignStep1Annotations = null;
      component.manualAlignStep2Annotations = null;
      component.isNextBtnDisabled = true;
      spinnerSpy = jest.spyOn(component.toggleSpinner, 'emit');
    });

    describe('when values are invalid', () => {
      [null, {}].forEach((event) => {
        it(`should do nothing when value for event is ${JSON.stringify(event)}`, () => {
          component.onNotifyUser(event);

          expect(component.manualAlignStep1Annotations).toBeFalsy();
          expect(component.manualAlignStep2Annotations).toBeFalsy();
          expect(component.isNextBtnDisabled).toBe(true);
          expect(spinnerSpy).not.toHaveBeenCalled();
        });
      });
    });

    describe('when next it selected using the contact menu', () => {
      it('should call onManualAlignNextClick ', () => {
        mockNotifyEvent.name = CANVAS_CALLBACK_NAME.nextOnDrawingCompareCallBack;
        jest.spyOn(component, 'onManualAlignNextClick');

        component.onNotifyUser(mockNotifyEvent);

        expect(component.onManualAlignNextClick).toHaveBeenCalledWith();
      });
    });
  });

  describe('onManualAlignmentComplete()', () => {
    it('should show the loading spinner and disable manual alignment mode', () => {
      createComponent();
      component.manualAlignStep1Annotations = <any>[
        { left: 10, top: 5 },
        { left: 500, top: 200 },
      ];
      component.manualAlignStep2Annotations = [...component.manualAlignStep1Annotations];

      jest.spyOn(component.toggleSpinner, 'emit');
      jest.spyOn(canvasManager, 'endRun');
      component.isInManualAlignMode = true;

      component.onManualAlignmentComplete();

      expect(component.toggleSpinner.emit).toHaveBeenCalledWith(true);
      expect(component.isInManualAlignMode).toBe(false);
      expect(canvasManager.endRun).toHaveBeenCalledWith(false);
    });

    it('should call manuallyAlignDrawing with the 4 points that were set', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      jest.spyOn(annotationsFacade, 'manuallyAlignDrawings');

      createComponent();
      component.manualAlignStep1Annotations = [<any>{ left: 10, top: 5 }, <any>{ left: 500, top: 200 }];

      component.manualAlignStep2Annotations = [<any>{ left: 56, top: 25 }, <any>{ left: 700, top: 600 }];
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

      expect(annotationsFacade.manuallyAlignDrawings).toHaveBeenCalledWith(result);
    });

    it('should call canvasManager.endRun after manuallyAlignDrawing', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const manualAlignSpy = jest.spyOn(annotationsFacade, 'manuallyAlignDrawings');
      const endRunSpy = jest.spyOn(canvasManager, 'endRun');

      createComponent();
      component.manualAlignStep1Annotations = [<any>{ left: 10, top: 5 }, <any>{ left: 500, top: 200 }];
      component.manualAlignStep2Annotations = [<any>{ left: 56, top: 25 }, <any>{ left: 700, top: 600 }];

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

      createComponent();
      component.currentMatrix = returnedMatrix;
    });

    describe('saveOverlays', () => {
      it('should create an overlay that represents the matrix created in copy annotations', () => {
        const drawingsApi = TestBed.inject(DrawingsApi);
        drawingsApi.isDrawingsLoaded$ = of(false);
        drawingsApi.drawingOverlays$ = of([]);
        annotationsFacade.isCloneAndUnlinkAnnotationsComplete$ = of(false);
        annotationsFacade.isCloneAndUnlinkAnnotationsError$ = of(false);
        component.estimateId = 'Est_56789';
        component.currentMatrix = { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 };
        component.drawingCompareConfig = <any>{
          originalDrawing: {
            id: 'orig_1234',
            name: 'Original_Drawing',
            imagePath: 'http://test_original_imagePath',
            pngPath: 'http://test_original_pngPath',
            transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          },
          revisedDrawing: {
            id: 'rev_5678',
            name: 'Revised_drawing',
            imagePath: 'http://test_revised_imagePath',
            pngPath: 'http://test_revised_pngPath',
          },
        };
        const saveDrawingOverlaySpy = jest.spyOn(drawingsApi, 'saveDrawingOverlay');

        component.onCopyAllAnnotations();

        const expectedOverlay = {
          id: null,
          name: 'Original_Drawing' + ' ' + component.versus + ' ' + 'Revised_drawing',
          estimateId: 'Est_56789',
          initialDrawingId: 'orig_1234',
          initialDrawingPath: 'http://test_original_imagePath',
          initialDrawingMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          initialDrawingColor: '#A10000',
          initialDrawingTransparency: 0,
          revisedDrawingId: 'rev_5678',
          revisedDrawingPath: 'http://test_revised_imagePath',
          revisedDrawingMatrix: { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 },
          revisedDrawingColor: '#012394',
          revisedDrawingTransparency: 0,
        };

        expect(saveDrawingOverlaySpy).toHaveBeenCalledWith(expectedOverlay, true);
      });

      describe('Already existing overlays associated with drawing to copy annotations to()', () => {
        [
          { initialDrawingId: 'DRAW_1234', revisedDrawingId: 'rev_5678' },
          { initialDrawingId: 'rev_5678', revisedDrawingId: 'DRAW_1234' },
        ].forEach((overlay) => {
          it('should show a confirmation message to the user explaing that any existing overlays associated with the drawing will be deleted on ok save overlays and swap drawings', () => {
            const annotationsFacade = TestBed.inject(AnnotationsFacade);
            jest.spyOn(annotationsFacade, 'cloneAndUnlinkAnnotations');

            const drawingsApi = TestBed.inject(DrawingsApi);
            drawingsApi.isDrawingsLoaded$ = of(false);
            drawingsApi.drawingOverlays$ = of(<any>[{ ...overlay }]);
            jest.spyOn(drawingsApi, 'saveDrawingOverlay');
            jest.spyOn(drawingsApi, 'createDrawingVersion');

            const confirmationDialog: MepDialogService = TestBed.inject(MepDialogService);
            jest.spyOn(confirmationDialog, 'customDialog').mockReturnValue({ afterClosed$: of(true) });

            jest.spyOn(component.toggleSpinner, 'emit');

            annotationsFacade.isCloneAndUnlinkAnnotationsComplete$ = of(false);
            annotationsFacade.isCloneAndUnlinkAnnotationsError$ = of(false);
            component.estimateId = 'Est_56789';
            component.currentMatrix = { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 };
            component.versus = `sharedAnnotation.drawingCompare.vs`;
            component.drawingCompareConfig = <any>{
              originalDrawing: {
                id: 'orig_1234',
                name: 'Original_Drawing',
                imagePath: 'http://test_original_imagePath',
                pngPath: 'http://test_original_pngPath',
                transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
              },
              revisedDrawing: {
                id: 'rev_5678',
                name: 'Revised_drawing',
                imagePath: 'http://test_revised_imagePath',
                pngPath: 'http://test_revised_pngPath',
              },
            };

            component.onCopyAllAnnotations();

            const expectedOverlay = {
              id: null,
              name: 'Original_Drawing' + ' ' + component.versus + ' ' + 'Revised_drawing',
              estimateId: 'Est_56789',
              initialDrawingId: 'orig_1234',
              initialDrawingPath: 'http://test_original_imagePath',
              initialDrawingMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
              initialDrawingColor: '#A10000',
              initialDrawingTransparency: 0,
              revisedDrawingId: 'rev_5678',
              revisedDrawingPath: 'http://test_revised_imagePath',
              revisedDrawingMatrix: { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 },
              revisedDrawingColor: '#012394',
              revisedDrawingTransparency: 0,
            };

            expect(confirmationDialog.customDialog).toHaveBeenCalledWith({
              isCloseDisabled: false,
              dialogHeight: 'auto',
              dialogMinHeight: '120px',
              dialogWidth: '400px',
              message:
                'sharedAnnotations.drawingCompare.deleteAllOverlaysForDrawingMessagePart1 ' +
                '"Revised_drawing" sharedAnnotations.drawingCompare.deleteAllOverlaysForDrawingMessagePart2',
              primaryButtonText: 'sharedAnnotations.drawingCompare.scaleChangeNotificationMsg.okButton',
              secondaryButtonText: 'sharedAnnotations.drawingCompare.scaleChangeNotificationMsg.cancelButton',
            });

            expect(drawingsApi.saveDrawingOverlay).toHaveBeenCalledWith(expectedOverlay, true);
            expect(drawingsApi.createDrawingVersion).toHaveBeenCalledWith('orig_1234', 'rev_5678', {
              a: 7,
              b: 8,
              c: 9,
              d: 10,
              tx: 11,
              ty: 12,
            });
            expect(annotationsFacade.cloneAndUnlinkAnnotations).toHaveBeenCalledWith('orig_1234', 'rev_5678');
            expect(component.toggleSpinner.emit).toHaveBeenCalledWith(true);
          });
        });

        [
          { initialDrawingId: 'DRAW_1234', revisedDrawingId: 'rev_5678' },
          { initialDrawingId: 'rev_5678', revisedDrawingId: 'DRAW_1234' },
        ].forEach((overlay) => {
          it('should show a confirmation message to the user explaing that any existing overlays associated with the drawing will be deleted on cancel not save overlay or copy annotations', () => {
            const annotationsFacade = TestBed.inject(AnnotationsFacade);
            jest.spyOn(annotationsFacade, 'cloneAndUnlinkAnnotations');

            const drawingsApi = TestBed.inject(DrawingsApi);
            drawingsApi.isDrawingsLoaded$ = of(false);
            drawingsApi.drawingOverlays$ = of(<any>[{ ...overlay }]);
            jest.spyOn(drawingsApi, 'saveDrawingOverlay');
            jest.spyOn(drawingsApi, 'createDrawingVersion');

            const confirmationDialog: MepDialogService = TestBed.inject(MepDialogService);
            jest.spyOn(confirmationDialog, 'customDialog').mockReturnValue({ afterClosed$: of(false) });

            jest.spyOn(component.toggleSpinner, 'emit');

            annotationsFacade.isCloneAndUnlinkAnnotationsComplete$ = of(false);
            annotationsFacade.isCloneAndUnlinkAnnotationsError$ = of(false);
            component.estimateId = 'Est_56789';
            component.currentMatrix = { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 };
            component.drawingCompareConfig = <any>{
              originalDrawing: {
                id: 'orig_1234',
                name: 'Original_Drawing',
                imagePath: 'http://test_original_imagePath',
                pngPath: 'http://test_original_pngPath',
                transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
              },
              revisedDrawing: {
                id: 'rev_5678',
                name: 'Revised_drawing',
                imagePath: 'http://test_revised_imagePath',
                pngPath: 'http://test_revised_pngPath',
              },
            };

            component.onCopyAllAnnotations();

            expect(drawingsApi.saveDrawingOverlay).not.toHaveBeenCalled();
            expect(drawingsApi.createDrawingVersion).not.toHaveBeenCalled();

            expect(annotationsFacade.cloneAndUnlinkAnnotations).not.toHaveBeenCalled();
            expect(component.toggleSpinner.emit).not.toHaveBeenCalled();
          });
        });

        it('should create an overlay that represents the matrix created in copy annotations and use the png path if no image path exists', () => {
          const drawingsApi = TestBed.inject(DrawingsApi);
          drawingsApi.isDrawingsLoaded$ = of(false);
          drawingsApi.drawingOverlays$ = of([]);
          annotationsFacade.isCloneAndUnlinkAnnotationsComplete$ = of(false);
          annotationsFacade.isCloneAndUnlinkAnnotationsError$ = of(false);
          component.estimateId = 'Est_56789';
          (component.currentMatrix = { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 }),
            (component.drawingCompareConfig = <any>{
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
            });
          const saveDrawingOverlaySpy = jest.spyOn(drawingsApi, 'saveDrawingOverlay');

          component.onCopyAllAnnotations();

          const expectedOverlay = {
            id: null,
            name: 'Original_Drawing' + ' ' + component.versus + ' ' + 'Revised_drawing',
            estimateId: 'Est_56789',
            initialDrawingId: 'orig_1234',
            initialDrawingPath: 'http://test_original_pngPath',
            initialDrawingMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
            initialDrawingColor: '#A10000',
            initialDrawingTransparency: 0,
            revisedDrawingId: 'rev_5678',
            revisedDrawingPath: 'http://test_revised_pngPath',
            revisedDrawingMatrix: { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 },
            revisedDrawingColor: '#012394',
            revisedDrawingTransparency: 0,
          };

          expect(saveDrawingOverlaySpy).toHaveBeenCalledWith(expectedOverlay, true);
        });
      });
    });
    it('should call drawingsApi.createDrawingVersion() with original drawing id, revised drawing id, the current transform matrix', () => {
      const drawingsApi = TestBed.inject(DrawingsApi);
      drawingsApi.isDrawingsLoaded$ = of(false);
      drawingsApi.drawingOverlays$ = of([]);
      annotationsFacade.isCloneAndUnlinkAnnotationsComplete$ = of(false);
      annotationsFacade.isCloneAndUnlinkAnnotationsError$ = of(false);

      component.drawingCompareConfig = <any>{
        originalDrawing: { id: 'orig_1234', name: 'Original_Drawing' },
        revisedDrawing: { id: 'rev_5678', name: 'Revised' },
      };
      const swapDrawingsSpy = jest.spyOn(drawingsApi, 'createDrawingVersion');

      component.onCopyAllAnnotations();

      expect(swapDrawingsSpy).toHaveBeenCalledWith('orig_1234', 'rev_5678', returnedMatrix);
    });

    it('should call annotationsFacade.cloneAndUnlinkAnnotations() with original drawing id and revised drawing id', () => {
      const drawingsApi = TestBed.inject(DrawingsApi);
      drawingsApi.isDrawingsLoaded$ = of(false);
      drawingsApi.drawingOverlays$ = of([]);
      annotationsFacade.isCloneAndUnlinkAnnotationsComplete$ = of(false);
      annotationsFacade.isCloneAndUnlinkAnnotationsError$ = of(false);

      component.drawingCompareConfig = <any>{
        originalDrawing: { id: 'orig_1234', name: 'Original_Drawing' },
        revisedDrawing: { id: 'rev_5678', name: 'Revised' },
      };
      const cloneUnlinkSpy = jest.spyOn(annotationsFacade, 'cloneAndUnlinkAnnotations');

      component.onCopyAllAnnotations();

      expect(cloneUnlinkSpy).toHaveBeenCalledWith('orig_1234', 'rev_5678');
    });

    it('should show the loading spinner', () => {
      const drawingsApi = TestBed.inject(DrawingsApi);
      drawingsApi.isDrawingsLoaded$ = of(false);
      drawingsApi.drawingOverlays$ = of([]);
      annotationsFacade.isCloneAndUnlinkAnnotationsComplete$ = of(false);
      annotationsFacade.isCloneAndUnlinkAnnotationsError$ = of(false);

      component.drawingCompareConfig = <any>{
        originalDrawing: { id: 'orig_1234', name: 'Original_Drawing' },
        revisedDrawing: { id: 'rev_5678', name: 'Revised' },
      };
      const spinnerSpy = jest.spyOn(component.toggleSpinner, 'emit');

      component.onCopyAllAnnotations();

      expect(spinnerSpy).toHaveBeenCalledWith(true);
    });

    [
      {
        originalDrawingId: null,
        revisedDrawingId: 'b2',
        currentMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
      },
      {
        originalDrawingId: 'a1',
        revisedDrawingId: null,
        currentMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
      },
      { originalDrawingId: 'a1', revisedDrawingId: 'b2', currentMatrix: null },
    ].forEach(({ originalDrawingId, revisedDrawingId, currentMatrix }) => {
      it(`should not swap drawings or clone annotations when originalDrawingId is ${originalDrawingId}, revisedDrawingId is ${revisedDrawingId}, and currentMatrix is ${JSON.stringify(
        currentMatrix
      )}`, () => {
        const drawingsApi = TestBed.inject(DrawingsApi);
        drawingsApi.isDrawingsLoaded$ = of(false);
        drawingsApi.drawingOverlays$ = of([]);
        annotationsFacade.isCloneAndUnlinkAnnotationsComplete$ = of(false);
        annotationsFacade.isCloneAndUnlinkAnnotationsError$ = of(false);

        component.drawingCompareConfig = <any>{
          originalDrawing: { id: originalDrawingId, name: 'Original' },
          revisedDrawing: { id: revisedDrawingId, name: 'Revised' },
        };
        component.currentMatrix = currentMatrix;
        const swapDrawingsSpy = jest.spyOn(drawingsApi, 'createDrawingVersion');
        const cloneUnlinkSpy = jest.spyOn(annotationsFacade, 'cloneAndUnlinkAnnotations');

        component.onCopyAllAnnotations();

        expect(swapDrawingsSpy).not.toHaveBeenCalled();
        expect(cloneUnlinkSpy).not.toHaveBeenCalled();
      });
    });

    it('should return the user to graphical takeoff after cloning annotations and reloading drawings, and ensure the revised drawing is selected', () => {
      const drawingsApi = TestBed.inject(DrawingsApi);
      drawingsApi.isDrawingsLoaded$ = of(true);
      drawingsApi.drawingOverlays$ = of([]);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      annotationsFacade.isCloneAndUnlinkAnnotationsComplete$ = of(true);
      annotationsFacade.isCloneAndUnlinkAnnotationsError$ = of(false);

      component.drawingCompareConfig = <any>{
        originalDrawing: { id: 'orig_1234', name: 'Original_Drawing' },
        revisedDrawing: { id: 'rev_5678', name: 'Revised' },
      };
      component.currentMatrix = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };
      const deactivateSpy = jest.spyOn(component, 'deactivateDrawingCompareMode');
      const selectSpy = jest.spyOn(drawingsApi, 'selectDrawing');

      component.onCopyAllAnnotations();

      expect(deactivateSpy).toHaveBeenCalledWith(true);
      expect(selectSpy).toHaveBeenCalledWith('orig_1234');
    });

    it(`should call orchestrateCopyAnnotations with a drawing request
      when the featureDrawingVersioningSagaEnabled = true and the values are not null`, () => {
      const versionDrawingsApi = TestBed.inject(VersionDrawingsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));

      createComponent();
      component.estimateId = 'Est_56789';
      component.currentMatrix = { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 };
      component.drawingCompareConfig = <any>{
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
      };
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

    it('should return the user to graphical takeoff after cloning annotations fails and reloading drawings, and ensure the revised drawing is selected', () => {
      const drawingsApi = TestBed.inject(DrawingsApi);
      drawingsApi.isDrawingsLoaded$ = of(true);
      drawingsApi.drawingOverlays$ = of([]);
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      annotationsFacade.isCloneAndUnlinkAnnotationsComplete$ = of(false);
      annotationsFacade.isCloneAndUnlinkAnnotationsError$ = of(true);

      component.drawingCompareConfig = <any>{
        originalDrawing: { id: 'foo123', name: null },
        revisedDrawing: { id: null, name: 'Revised' },
      };
      component.currentMatrix = null;
      const deactivateSpy = jest.spyOn(component, 'deactivateDrawingCompareMode');

      component.onCopyAllAnnotations();

      expect(deactivateSpy).toHaveBeenCalledWith(false);
    });

    [
      { isCloneAndUnlinkAnnotationsComplete: false, isDrawingsLoaded: true },
      { isCloneAndUnlinkAnnotationsComplete: true, isDrawingsLoaded: false },
      { isCloneAndUnlinkAnnotationsComplete: false, isDrawingsLoaded: false },
    ].forEach(({ isCloneAndUnlinkAnnotationsComplete, isDrawingsLoaded }) => {
      it(`should not return the user to graphical takeoff when isCloneAndUnlinkAnnotationsComplete$ is ${isCloneAndUnlinkAnnotationsComplete} and isDrawingsLoaded is ${isDrawingsLoaded}`, () => {
        const drawingsApi = TestBed.inject(DrawingsApi);
        drawingsApi.isDrawingsLoaded$ = of(isDrawingsLoaded);
        drawingsApi.drawingOverlays$ = of([]);
        annotationsFacade.isCloneAndUnlinkAnnotationsComplete$ = of(isCloneAndUnlinkAnnotationsComplete);
        annotationsFacade.isCloneAndUnlinkAnnotationsError$ = of(false);

        component.currentMatrix = { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 };
        component.drawingCompareConfig = <any>{
          originalDrawing: {
            id: 'orig_1234',
            name: 'Original_Drawing',
            imagePath: 'http://test_original_imagePath',
            pngPath: 'http://test_original_pngPath',
            transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          },
          revisedDrawing: {
            id: 'rev_5678',
            name: 'Revised_drawing',
            imagePath: 'http://test_revised_imagePath',
            pngPath: 'http://test_revised_pngPath',
          },
        };
        component.currentMatrix = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };
        const deactivateSpy = jest.spyOn(component.deactivateDrawingCompare, 'emit');
        const selectSpy = jest.spyOn(drawingsApi, 'selectDrawing');

        component.onCopyAllAnnotations();

        expect(deactivateSpy).not.toHaveBeenCalled();
        expect(selectSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('Save Overlay Popup Dialog', () => {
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
        jest.spyOn(confirmationDialog, 'customDialog');

        const drawingsApi = TestBed.inject(DrawingsApi);
        drawingsApi.drawingOverlays$ = of([]);
        const drawingCompareConfig = <any>{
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
        };
        createComponent();
        component.currentMatrix = { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 };
        component.drawingCompareConfig = drawingCompareConfig;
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
          jest.spyOn(confirmationDialog, 'customDialog').mockReturnValue({ afterClosed$: of(true) });

          const drawingsApi = TestBed.inject(DrawingsApi);
          drawingsApi.drawingOverlays$ = of(<any>[{ initialDrawingId: '123456', revisedDrawingId: '5779877' }]);
          const drawingCompareConfig = <any>{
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
          };
          createComponent();
          component.currentMatrix = { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 };
          component.drawingCompareConfig = drawingCompareConfig;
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
            message: 'sharedAnnotations.drawingCompare.deleteExistingOverlayMessage',
            primaryButtonText: 'sharedAnnotations.drawingCompare.scaleChangeNotificationMsg.okButton',
            secondaryButtonText: 'sharedAnnotations.drawingCompare.scaleChangeNotificationMsg.cancelButton',
          });
          expect(drawingsApi.replaceDrawingOverlay).toHaveBeenCalledWith(overlayResult);
          expect(component.modal.instance.hide).toHaveBeenCalled();
        });

        it(`should show a confirmation message to the user explaing that an overlay already exists and will be deleted
        - on cancel not save a new overlay`, () => {
          const confirmationDialog: MepDialogService = TestBed.inject(MepDialogService);
          jest.spyOn(confirmationDialog, 'customDialog').mockReturnValue({ afterClosed$: of(false) });

          const drawingsApi = TestBed.inject(DrawingsApi);
          drawingsApi.drawingOverlays$ = of(<any>[{ initialDrawingId: '123456', revisedDrawingId: '5779877' }]);
          const drawingCompareConfig = <any>{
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
          };
          createComponent();
          component.currentMatrix = { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 };
          component.drawingCompareConfig = drawingCompareConfig;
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
            message: 'sharedAnnotations.drawingCompare.deleteExistingOverlayMessage',
            primaryButtonText: 'sharedAnnotations.drawingCompare.scaleChangeNotificationMsg.okButton',
            secondaryButtonText: 'sharedAnnotations.drawingCompare.scaleChangeNotificationMsg.cancelButton',
          });
          expect(drawingsApi.replaceDrawingOverlay).not.toHaveBeenCalledWith(overlayResult);
          expect(component.modal.instance.hide).toHaveBeenCalled();
        });
      });

      it('should save using the pngPath if no imagePath is available', () => {
        const drawingsApi = TestBed.inject(DrawingsApi);
        drawingsApi.drawingOverlays$ = of([]);
        const drawingCompareConfig = <any>{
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
        };
        createComponent();
        component.currentMatrix = { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 };
        component.drawingCompareConfig = drawingCompareConfig;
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

      drawingsApi.drawingOverlays$ = of(<any>[existingOverlay1, existingOverlay2]);
      drawingsApi.drawingsRealigned$ = of(true);

      const drawingCompareConfig = <any>{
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
      };

      createComponent();
      component.currentMatrix = { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 };
      component.drawingCompareConfig = drawingCompareConfig;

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
    });

    it('should NOT realign the existing overlay nor deactivate drawing compare mode if no existing overlay is found', () => {
      const drawingsApi = TestBed.inject(DrawingsApi);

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

      drawingsApi.drawingOverlays$ = of(<any>[existingOverlay2]);
      drawingsApi.drawingsRealigned$ = of(false);

      const drawingCompareConfig = <any>{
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
      };

      createComponent();
      component.currentMatrix = { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 };
      component.drawingCompareConfig = drawingCompareConfig;

      const realignDrawingOverlaySpy = jest.spyOn(drawingsApi, 'realignDrawingOverlay');
      const updateDrawingMatrixSpy = jest.spyOn(drawingsApi, 'updateDrawingMatrix');
      jest.spyOn(component, 'deactivateDrawingCompareMode');
      component.onRealignDrawingOverlay();

      expect(realignDrawingOverlaySpy).not.toHaveBeenCalled();
      expect(updateDrawingMatrixSpy).not.toHaveBeenCalled();
      expect(component.deactivateDrawingCompareMode).not.toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should call next on unsubscribe to terminate subscriptions', () => {
      createComponent();
      const subSpy = jest.spyOn(component.unsubscribe$, 'next');
      component.ngOnDestroy();
      expect(subSpy).toHaveBeenCalled();
    });
  });
});
