import { TestBed } from '@angular/core/testing';
import { EstimatesFacade, MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { SharedLayerStateService } from './shared-layer-state.service';

describe('SharedLayerStateService', () => {
  let annotationsFacade: AnnotationsFacade;
  let mepAuthenticateFacade: MepAuthenticateFacade;
  let stylesFacade: StylesFacade;
  let estimatesFacade: EstimatesFacade;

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

    estimatesFacade = MockService(EstimatesFacade, {
      selectedEstimate$: EMPTY,
    });

    mepAuthenticateFacade = MockService(MepAuthenticateFacade, {
      userId$: EMPTY,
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
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacade },
        { provide: StylesFacade, useFactory: () => stylesFacade },
      ],
    });
  });

  describe('component creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      const subject = TestBed.inject(SharedLayerStateService);
      expect(subject).toBeTruthy();
    });
  });

  describe('selectedAnnotationLayerId$', () => {
    it('should emit the selected annotation layer id from AnnotationsFacade when subscribed', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      annotationsFacade.selectedAnnotationLayerId$ = of('layer-id');

      const subject = TestBed.inject(SharedLayerStateService);
      const emits: string[] = [];
      subject.selectedAnnotationLayerId$.subscribe((layerId) => emits.push(layerId));

      expect(emits.length).toBe(1);
      expect(emits[0]).toEqual('layer-id');
    });
  });

  describe('userId$', () => {
    it('should emit the user id from MepAuthenticateFacade when subscribed', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.userId$ = of('user-id');

      const emits: string[] = [];
      const subject = TestBed.inject(SharedLayerStateService);
      subject.userId$.subscribe((e) => emits.push(e));

      expect(emits.length).toBe(1);
      expect(emits[0]).toEqual('user-id');
    });
  });

  describe('selectedEstimate$', () => {
    it('should emit the selected estimate from EstimatesFacade when subscribed', () => {
      const estimate: MEPEstimateDto = {
        id: 'id',
        name: 'name',
      } as MEPEstimateDto;
      const estimatesFacadeStub = TestBed.inject(EstimatesFacade);
      estimatesFacadeStub.selectedEstimate$ = of(estimate);

      const subject = TestBed.inject(SharedLayerStateService);
      const emits: MEPEstimateDto[] = [];
      subject.selectedEstimate$.subscribe((result) => emits.push(result));

      expect(emits.length).toBe(1);
      expect(emits[0].id).toEqual('id');
      expect(emits[0].name).toEqual('name');
      expect(emits[0]).toEqual(estimate);
    });
  });

  describe('companyStyles$', () => {
    it('should emit company styles from StylesFacade when subscribed', () => {
      const stylesFacade = TestBed.inject(StylesFacade);
      stylesFacade.companyStyles$ = of(<any>COMPANY_STYLES_MOCK);

      const companyStylesEmits: any[][] = [];
      const subject = TestBed.inject(SharedLayerStateService);
      subject.companyStyles$.subscribe((e) => companyStylesEmits.push(e));

      expect(companyStylesEmits.length).toBe(1);
      expect(companyStylesEmits[0].length).toBe(1);
      expect(companyStylesEmits[0][0].id).toEqual('company-style-id');
      expect(companyStylesEmits[0][0].jobId).toBeNull();
      expect(companyStylesEmits[0][0].name).toEqual('Company Style');
      expect(companyStylesEmits[0]).toEqual(COMPANY_STYLES_MOCK);
    });
  });

  describe('jobStyles$', () => {
    it('should emit job styles from StylesFacade when subscribed', () => {
      const stylesFacade = TestBed.inject(StylesFacade);
      stylesFacade.jobStyles$ = of(<any>JOB_STYLES_MOCK);

      const jobStylesEmits: any[][] = [];
      const subject = TestBed.inject(SharedLayerStateService);
      subject.jobStyles$.subscribe((e) => jobStylesEmits.push(e));

      expect(jobStylesEmits.length).toBe(1);
      expect(jobStylesEmits[0].length).toBe(1);
      expect(jobStylesEmits[0][0].id).toEqual('job-style-id');
      expect(jobStylesEmits[0][0].jobId).toEqual('job-id');
      expect(jobStylesEmits[0][0].name).toEqual('Job Style');
      expect(jobStylesEmits[0]).toEqual(JOB_STYLES_MOCK);
    });
  });
});
