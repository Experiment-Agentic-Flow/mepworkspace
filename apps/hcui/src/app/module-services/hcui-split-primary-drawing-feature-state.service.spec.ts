import { TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { TakeoffOrchestratorFacade } from '@hcworkspace/takeoff/orchestrator/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { HcuiSplitPrimaryDrawingFeatureStateService } from './hcui-split-primary-drawing-feature-state.service';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('HcuiSplitPrimaryDrawingFeatureStateService', () => {
  let featureFlagsApi: FeatureFlagsApi;
  let annotationFacade: AnnotationsFacade;
  let estimateFacade: EstimatesFacade;
  let takeoffOrchestratorFacade: TakeoffOrchestratorFacade;
  let drawingsFacade: DrawingsFacade;

  beforeEach(async () => {
    featureFlagsApi = MockService(FeatureFlagsApi, {
      featureFlagData$: EMPTY,
    });

    annotationFacade = MockService(AnnotationsFacade, {
      selectedAnnotationGroups$: of([]),
      currentAnnotation$: EMPTY,
      currentAnnotationLinkedQty$: EMPTY,
    });

    estimateFacade = MockService(EstimatesFacade, {
      selectedEstimateId$: EMPTY,
    });

    takeoffOrchestratorFacade = MockService(TakeoffOrchestratorFacade, {
      isDeleteTakeoffSuccessfully$: EMPTY,
      deleteErrorInformation$: EMPTY,
    });

    drawingsFacade = MockService(DrawingsFacade, {
      selectedDrawing$: EMPTY,
    });

    await TestBed.configureTestingModule({
      providers: [
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: AnnotationsFacade, useValue: annotationFacade },
        { provide: EstimatesFacade, useValue: estimateFacade },
        { provide: TakeoffOrchestratorFacade, useValue: takeoffOrchestratorFacade },
        { provide: DrawingsFacade, useValue: drawingsFacade },
      ],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(HcuiSplitPrimaryDrawingFeatureStateService);
    expect(service).toBeTruthy();
  });

  describe('isPrimaryDrawingDetachable$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on environment feature flag`, () => {
        featureFlagsApi.featureSplitPrimaryDrawing$ = of(value);
        const service = TestBed.inject(HcuiSplitPrimaryDrawingFeatureStateService);

        let result: boolean;
        service.isPrimaryDrawingDetachable$.subscribe((res) => (result = res));

        expect(result).toEqual(value);
      })
    );
  });

  it(`should subscribe to selectedAnnotationGroups from annotationsFacade and return the selected annotationGroup if any`, () => {
    const selectedAnnotationGroup = [{ id: 'test_id' }] as AnnotationGroup[];
    annotationFacade.selectedAnnotationGroups$ = of(selectedAnnotationGroup);
    const service = TestBed.inject(HcuiSplitPrimaryDrawingFeatureStateService);

    const emits = [];
    service.selectedAnnotationGroup$.subscribe((selectedAnnotationGroup) => emits.push(selectedAnnotationGroup));

    expect(emits[0]).toEqual(selectedAnnotationGroup[0]);
  });

  it(`should subscribe to selectedAnnotationGroups from annotationsFacade and return undefined if no annotationGroup is selected`, () => {
    const selectedAnnotationGroup = [];
    annotationFacade.selectedAnnotationGroups$ = of(selectedAnnotationGroup);
    const service = TestBed.inject(HcuiSplitPrimaryDrawingFeatureStateService);

    const emits = [];
    service.selectedAnnotationGroup$.subscribe((selectedAnnotationGroup) => emits.push(selectedAnnotationGroup));

    expect(emits[0]).toEqual(undefined);
  });

  it(`should subscribe to selectedDrawing from drawingsFacade`, () => {
    const selectedDrawing = { id: 'test_id' } as Drawing;
    drawingsFacade.selectedDrawing$ = of(selectedDrawing);
    const service = TestBed.inject(HcuiSplitPrimaryDrawingFeatureStateService);

    const emits = [];
    service.selectedDrawing$.subscribe((selectedDrawing) => emits.push(selectedDrawing));

    expect(emits[0]).toEqual(selectedDrawing);
  });

  it('should set currentAnnotation$ with the currentAnnotation$ from AnnotationsFacade', () => {
    const annotation = {
      drawingId: 'drawingId',
      estimateId: 'estimateId',
      annotations: [],
    } as AnnotationGroup;

    annotationFacade.currentAnnotation$ = of(annotation);

    const service = TestBed.inject(HcuiSplitPrimaryDrawingFeatureStateService);
    const emits = [];
    service.currentAnnotation$.subscribe((emit) => emits.push(emit));

    expect(emits[0]).toEqual(annotation);
  });

  it('should set currentAnnotationLinkedQty$ with the currentAnnotationLinkedQty$ from AnnotationsFacade', () => {
    const quantities = {
      totalCount: 0,
      countedCount: 0,
      totalLength: 0,
      countedLength: 0,
    } as Quantities;

    annotationFacade.currentAnnotationLinkedQty$ = of(quantities);

    const service = TestBed.inject(HcuiSplitPrimaryDrawingFeatureStateService);
    const emits = [];
    service.currentAnnotationLinkedQty$.subscribe((emit) => emits.push(emit));

    expect(emits[0]).toEqual(quantities);
  });
});
