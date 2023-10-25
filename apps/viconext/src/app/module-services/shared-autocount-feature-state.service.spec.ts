import { TestBed } from '@angular/core/testing';
import { AnnotationsService } from '@hcworkspace/shared/estimating/annotations/data-access';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { SharedAutocountFeatureStateService } from './shared-autocount-feature-state.service';

describe('SharedAutocountFeatureStateService', () => {
  let annotationsServiceStub: AnnotationsService;

  beforeEach(() => {
    annotationsServiceStub = MockService(AnnotationsService, {
      getWorkspacesByEstimateId: () => of([]),
    });

    TestBed.configureTestingModule({
      providers: [
        SharedAutocountFeatureStateService,
        {
          provide: AnnotationsService,
          useFactory: () => annotationsServiceStub,
        },
      ],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(SharedAutocountFeatureStateService);
    expect(service).toBeTruthy();
  });

  it('getWorkspacesByEstimateId should call getWorkspacesByEstimateId from annotationsService', () => {
    const getWorkspacesByEstimateIdSpy = spyOn(annotationsServiceStub, 'getWorkspacesByEstimateId');

    const service = TestBed.inject(SharedAutocountFeatureStateService);
    service.getWorkspacesByEstimateId('1');

    expect(getWorkspacesByEstimateIdSpy).toHaveBeenCalledWith('1');
  });
});
