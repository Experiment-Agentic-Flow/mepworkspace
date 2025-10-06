import { TestBed } from '@angular/core/testing';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { TakeoffRecommendedFeatureStateService } from './takeoff-recommended-feature-state.service';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';

describe('TakeoffRecommendedFeatureStateService', () => {
  beforeEach(() => {
    const annotationsFacade = MockService(AnnotationsFacade);

    TestBed.configureTestingModule({
      providers: [
        TakeoffRecommendedFeatureStateService,
        { provide: AnnotationsFacade, useFactory: () => annotationsFacade },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TakeoffRecommendedFeatureStateService);
    expect(subject).toBeTruthy();
  });

  it('should provide annotationGroups$', () => {
    const expectedAnnotationGroups = <any>[{ group: 'A' }, { group: 'B' }];
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.annotationGroups$ = of(expectedAnnotationGroups);

    let actualAnnotationGroups;
    const subject = TestBed.inject(TakeoffRecommendedFeatureStateService) as TakeoffRecommendedFeatureStateService;

    subject.annotationGroups$.subscribe((result) => (actualAnnotationGroups = result));

    expect(actualAnnotationGroups).toEqual(expectedAnnotationGroups);
  });

  it('should set current annotation group', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    const annotationGroup = <any>{ group: 'A' };
    jest.spyOn(annotationsFacade, 'setCurrentAnnotationGroup');
    const subject = TestBed.inject(TakeoffRecommendedFeatureStateService) as TakeoffRecommendedFeatureStateService;

    subject.setCurrentAnnotationGroup(annotationGroup);

    expect(annotationsFacade.setCurrentAnnotationGroup).toHaveBeenCalledWith(annotationGroup);
  });
});
