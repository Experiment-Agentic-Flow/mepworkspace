import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { hot } from 'jasmine-marbles/es6';
import { of } from 'rxjs';
import { SharedLayerStateService } from './shared-layer-state.service';

describe('SharedLayerStateService', () => {
  const licenseFacadeStub = <any>{
    featureFlagData$: of(),
  };

  const stylesFacadeStub = <any>{
    styles$: of([]),
  };

  const annotationsFacadeStub = <any>{
    selectedAnnotationLayerId$: of(),
    selectedAnnotationLayerChanged() {},
  };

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

  describe('featureLayers$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_Layers: value } });
        const subject = TestBed.inject(SharedLayerStateService);
        expect(subject.featureLayers$).toBeObservable(hot('a', { a: value }));
      })
    );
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
});
