import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { HcuiSplitPrimaryDrawingFeatureStateService } from './hcui-split-primary-drawing-feature-state.service';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { TakeoffOrchestratorFacade } from '@hcworkspace/takeoff/orchestrator/data-access';

describe('HcuiSplitPrimaryDrawingFeatureStateService', () => {
  let licenseFacade: LicenseFacade;
  let annotationFacade: AnnotationsFacade;
  let estimateFacade: EstimatesFacade;
  let takeoffOrchestratorFacade: TakeoffOrchestratorFacade;

  beforeEach(() => {
    licenseFacade = MockService(LicenseFacade, {
      featureFlagData$: EMPTY,
    });

    annotationFacade = MockService(AnnotationsFacade, {
      selectedAnnotationGroups$: of([]),
    });

    estimateFacade = MockService(EstimatesFacade, {
      selectedEstimateId$: EMPTY,
    });

    takeoffOrchestratorFacade = MockService(TakeoffOrchestratorFacade, {
      isDeleteTakeoffSuccessfully$: EMPTY,
      deleteErrorInformation$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: LicenseFacade, useValue: licenseFacade },
        { provide: AnnotationsFacade, useValue: annotationFacade },
        { provide: EstimatesFacade, useValue: estimateFacade },
        { provide: TakeoffOrchestratorFacade, useValue: takeoffOrchestratorFacade },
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
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureSplitPrimaryDrawing$ = of(value);
        const service = TestBed.inject(HcuiSplitPrimaryDrawingFeatureStateService);

        let result: boolean;
        service.isPrimaryDrawingDetachable$.subscribe((res) => (result = res));

        expect(result).toEqual(value);
      })
    );
  });

  it(`should subscribe to selectedAnnotationGroups from annotationsFacade and return the selected annotationGroup if any`, () => {
    const annotationFacadeStub = TestBed.inject(AnnotationsFacade) as AnnotationsFacade;
    const selectedAnnotationGroup = [{ id: 'test_id' }] as AnnotationGroup[];
    annotationFacadeStub.selectedAnnotationGroups$ = of(selectedAnnotationGroup);
    const service = TestBed.inject(HcuiSplitPrimaryDrawingFeatureStateService);

    const emits = [];
    service.selectedAnnotationGroup$.subscribe((seletedAnnotationGroup) => emits.push(seletedAnnotationGroup));

    expect(emits[0]).toEqual(selectedAnnotationGroup[0]);
  });

  it(`should subscribe to selectedAnnotationGroups from annotationsFacade and return undefined if no annotationGroup is selected`, () => {
    const annotationFacadeStub = TestBed.inject(AnnotationsFacade) as AnnotationsFacade;
    const selectedAnnotationGroup = [];
    annotationFacadeStub.selectedAnnotationGroups$ = of(selectedAnnotationGroup);
    const service = TestBed.inject(HcuiSplitPrimaryDrawingFeatureStateService);

    const emits = [];
    service.selectedAnnotationGroup$.subscribe((seletedAnnotationGroup) => emits.push(seletedAnnotationGroup));

    expect(emits[0]).toEqual(undefined);
  });
});
