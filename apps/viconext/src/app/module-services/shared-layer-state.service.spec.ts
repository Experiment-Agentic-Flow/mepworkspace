import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { SharedLayerStateService } from './shared-layer-state.service';

describe('SharedLayerStateService', () => {
  let stylesFacade: StylesFacade;

  const annotationsFacadeStub = <any>{
    selectedAnnotationLayerId$: of(),
    selectedAnnotationLayerChanged() {},
  };

  const mepAuthenticateFacadeStub = <any>{
    userId$: of(),
  };

  const JOB_STYLES_MOCK = [
    {
      id: 'default',
      name: 'Default',
      pointStyle: 'circle',
      linePattern: 0,
      pointSize: 3,
      strokeWidth: 3,
      highlighterWidth: 20,
      pointColor: '#084a91',
      fillColor: '#084a91',
      lineColor: '#084a91',
      highlighterColor: '#ffff00',
      transparency: 0,
      industries: [],
      jobId: 'default',
      opacity: 1,
    },
  ];

  const COMPANY_STYLES_MOCK = [
    {
      id: 'default',
      name: 'Default',
      pointStyle: 'circle',
      linePattern: 0,
      pointSize: 3,
      strokeWidth: 3,
      highlighterWidth: 20,
      pointColor: '#084a91',
      fillColor: '#084a91',
      lineColor: '#084a91',
      highlighterColor: '#ffff00',
      transparency: 0,
      industries: [],
      jobId: 'default',
      opacity: 1,
    },
  ];

  beforeEach(() => {
    stylesFacade = MockService(StylesFacade, {
      companyStyles$: of([]),
      jobStyles$: of([]),
    });

    TestBed.configureTestingModule({
      providers: [
        SharedLayerStateService,
        { provide: StylesFacade, useValue: stylesFacade },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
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
    const annotationsFacadeStub = TestBed.inject(AnnotationsFacade) as AnnotationsFacade;
    annotationsFacadeStub.selectedAnnotationLayerChanged = () => {};

    const facadeSpy = spyOn(annotationsFacadeStub, 'selectedAnnotationLayerChanged');
    const subject = TestBed.inject(SharedLayerStateService);

    subject.selectedAnnotationLayerChanged(<any>{});

    expect(facadeSpy).toHaveBeenCalled();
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
});
