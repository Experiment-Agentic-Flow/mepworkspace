import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { SharedLayerStateService } from './shared-layer-state.service';

describe('SharedLayerStateService', () => {
  let annotationsFacade: AnnotationsFacade;
  let estimatesFacade: EstimatesFacade;
  let mepAuthenticateFacade: MepAuthenticateFacade;
  let licenseFacade: LicenseFacade;
  let stylesFacade: StylesFacade;

  const JOB_STYLES_MOCK = [
    {
      id: 'job-style-id',
      jobId: 'job-id',
      name: 'Job Style',
      pointStyle: '',
      strokeWidth: 25,
      highlighterWidth: 10,
      linePattern: 'Solid',
      pointSize: 15,
      lineColor: '',
      highlighterColor: '',
    },
  ];

  const COMPANY_STYLES_MOCK = [
    {
      id: 'company-style-id',
      jobId: null,
      name: 'Company Style',
      pointStyle: '',
      strokeWidth: 25,
      highlighterWidth: 10,
      linePattern: 'Solid',
      pointSize: 15,
      lineColor: '',
      highlighterColor: '',
    },
  ];

  beforeEach(() => {
    annotationsFacade = MockService(AnnotationsFacade, {
      selectedAnnotationLayerId$: EMPTY,
    });
    spyOnAllFunctions(annotationsFacade);

    estimatesFacade = MockService(EstimatesFacade, {
      selectedEstimate$: EMPTY,
    });

    mepAuthenticateFacade = MockService(MepAuthenticateFacade, {
      userId$: EMPTY,
    });

    licenseFacade = MockService(LicenseFacade, {
      featureFlagData$: EMPTY,
    });

    stylesFacade = MockService(StylesFacade, {
      companyStyles$: of([]),
      jobStyles$: of([]),
    });

    TestBed.configureTestingModule({
      providers: [
        SharedLayerStateService,
        { provide: AnnotationsFacade, useFactory: () => annotationsFacade },
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: LicenseFacade, useValue: licenseFacade },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacade },
        { provide: StylesFacade, useFactory: () => stylesFacade },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SharedLayerStateService);
    expect(subject).toBeTruthy();
  });

  it('selectedAnnotationLayerId$ should provide selected annotation layer id', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.selectedAnnotationLayerId$ = of('layer-id');

    const subject = TestBed.inject(SharedLayerStateService);
    subject.selectedAnnotationLayerId$.subscribe((layerId) => expect(layerId).toEqual('layer-id'));
  });

  it('should call selectedAnnotationLayerChanged on the annotationsFacade', () => {
    const subject = TestBed.inject(SharedLayerStateService);

    subject.selectedAnnotationLayerChanged(<any>{});

    expect(annotationsFacade.selectedAnnotationLayerChanged).toHaveBeenCalled();
  });

  it('should return job and company styles', () => {
    const stylesFacade = TestBed.inject(StylesFacade);
    stylesFacade.companyStyles$ = of(<any>COMPANY_STYLES_MOCK);
    stylesFacade.jobStyles$ = of(<any>JOB_STYLES_MOCK);

    const companyStylesEmits = [];
    const jobStylesEmits = [];
    const subject = TestBed.inject(SharedLayerStateService);
    subject.companyStyles$.subscribe((e) => companyStylesEmits.push(e));
    subject.jobStyles$.subscribe((e) => jobStylesEmits.push(e));
    expect(companyStylesEmits[0]).toEqual(COMPANY_STYLES_MOCK);
    expect(jobStylesEmits[0]).toEqual(JOB_STYLES_MOCK);
  });

  it('should return user id', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.userId$ = of('user-id');

    const emits = [];
    const subject = TestBed.inject(SharedLayerStateService);
    subject.userId$.subscribe((e) => emits.push(e));
    expect(emits[0]).toEqual('user-id');
  });

  describe('enableLayerTemplatesFeature$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_LayerTemplates: value } });

        const subject = TestBed.inject(SharedLayerStateService);
        expect(subject.enableLayerTemplatesFeature$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  it('should set selectedEstimate$ with the selectedEstimate$ from EstimatesFacade', () => {
    const estimate: Estimate = {
      id: 'id',
      name: 'name',
    } as Estimate;
    const estimatesFacadeStub = TestBed.inject(EstimatesFacade);
    estimatesFacadeStub.selectedEstimate$ = of(estimate);

    const service = TestBed.inject(SharedLayerStateService);

    const emit = [];
    service.selectedEstimate$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(estimate);
  });
});
