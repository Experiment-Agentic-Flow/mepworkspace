import { TestBed } from '@angular/core/testing';
import { QuantityTakeoffFeatureStateService } from './quantity-takeoff-feature-state.service';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { MockService } from 'ng-mocks';

describe('QuantityTakeoffFeatureStateService', () => {
  let annotationsFacadeStub: AnnotationsFacade;

  beforeEach(() => {
    annotationsFacadeStub = MockService(AnnotationsFacade);
    spyOnAllFunctions(annotationsFacadeStub);

    TestBed.configureTestingModule({
      providers: [QuantityTakeoffFeatureStateService, { provide: AnnotationsFacade, useValue: annotationsFacadeStub }],
    });
  });

  it('should be created', () => {
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);
    expect(service).toBeTruthy();
  });

  it('should create annotation group', () => {
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);

    service.createAnnotationGroup({ groupId: '1' });

    expect(annotationsFacadeStub.createAnnotationGroup).toHaveBeenCalledWith({ groupId: '1' });
  });

  it('should reset current takeoff', () => {
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);

    service.resetCurrentTakeoff();

    expect(annotationsFacadeStub.resetCurrentTakeoff).toHaveBeenCalled();
  });

  it('should load annotations for drawing', () => {
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);

    service.loadAnnotationsForDrawing('1');

    expect(annotationsFacadeStub.loadAnnotationsForDrawing).toHaveBeenCalledWith('1');
  });
});
