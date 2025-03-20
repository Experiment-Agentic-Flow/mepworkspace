import { TestBed } from '@angular/core/testing';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { TakeoffRecommendedFeatureStateService } from './takeoff-recommended-feature-state.service';
import { RecommendedItemsContentProvider } from '@hcworkspace/hcui/content-providers/feature';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';

describe('TakeoffRecommendedFeatureStateService', () => {
  beforeEach(() => {
    const recommendedItemsContentProvider = MockService(RecommendedItemsContentProvider, {
      contentSearchConfig: <any>{
          providerName: 'Recommended'
        }
      });

    const annotationsFacade = MockService(AnnotationsFacade);

    TestBed.configureTestingModule({
      providers: [
        TakeoffRecommendedFeatureStateService,
        { provide: RecommendedItemsContentProvider, useFactory: () => recommendedItemsContentProvider },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacade },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TakeoffRecommendedFeatureStateService);
    expect(subject).toBeTruthy();
  });

  it('should provide searchProviderConfigs$', () => {
    const recommendedItemsContentProvider = TestBed.inject(RecommendedItemsContentProvider);
    recommendedItemsContentProvider.contentSearchConfig = <any>{ providerName: 'Recommended' };
    const subject = TestBed.inject(TakeoffRecommendedFeatureStateService) as TakeoffRecommendedFeatureStateService;
    const expectedConfigs = <any>[{ providerName: 'Recommended' }];

    let actualConfigs: ContentSearchProviderConfig[];

    subject.searchProviderConfigs$.subscribe((result) => (actualConfigs = result));

    expect(actualConfigs).toEqual(expectedConfigs);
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
