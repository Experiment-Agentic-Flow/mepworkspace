import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { of } from 'rxjs';
import { SharedLayerStateService } from './shared-layer-state.service';

describe('SharedLayerStateService', () => {
  const licenseFacadeStub = <any>{
    featureDevDiffLevelsStyles$: of(),
  };

  const stylesFacadeStub = <any>{
    companyStyles$: of([]),
    jobStyles$: of([]),
  };

  const annotationsFacadeStub = <any>{
    selectedAnnotationLayerId$: of(),
    selectedAnnotationLayerChanged() {},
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
    }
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
    }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SharedLayerStateService,
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: StylesFacade, useFactory: () => stylesFacadeStub },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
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

  it('should return job styles if style industry selection is enabled', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureDevDiffLevelsStyles$ = of(true);

    const stylesFacade = TestBed.inject(StylesFacade);
    stylesFacade.companyStyles$ = of(<any>COMPANY_STYLES_MOCK);
    stylesFacade.jobStyles$ = of(<any>JOB_STYLES_MOCK);

    const emits = [];
    const subject = TestBed.inject(SharedLayerStateService);
    subject.styles$.subscribe((e) => emits.push(e));
    expect(emits[0]).toEqual(JOB_STYLES_MOCK);
  });

  it('should return company styles if style industry selection is not enabled', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureDevDiffLevelsStyles$ = of(false);

    const stylesFacade = TestBed.inject(StylesFacade);
    stylesFacade.companyStyles$ = of(<any>COMPANY_STYLES_MOCK);
    stylesFacade.jobStyles$ = of(<any>JOB_STYLES_MOCK);

    const emits = [];
    const subject = TestBed.inject(SharedLayerStateService);
    subject.styles$.subscribe((e) => emits.push(e));
    expect(emits[0]).toEqual(COMPANY_STYLES_MOCK);
  });
});