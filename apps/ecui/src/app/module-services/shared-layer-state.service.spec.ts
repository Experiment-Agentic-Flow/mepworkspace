import { TestBed } from '@angular/core/testing';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { of } from 'rxjs';
import { SharedLayerStateService } from './shared-layer-state.service';

describe('SharedLayerStateService', () => {
  const stylesFacadeStub = <any>{
    companyStyles$: of([]),
    jobStyles$: of([]),
  };

  const annotationsFacadeStub = <any>{
    selectedAnnotationLayerId$: of(),
    selectedAnnotationLayerChanged() {},
  };

  const licenseFacadeStub = <any>{
    featureDevDiffLevelsStyles$: of(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SharedLayerStateService,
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

    let result;
    const subject = TestBed.inject(SharedLayerStateService);
    subject.selectedAnnotationLayerId$.subscribe((layerId) => (result = layerId));
    expect(result).toEqual('layer-id');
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
