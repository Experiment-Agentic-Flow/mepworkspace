import { Injectable } from '@angular/core';
import { RecommendedItemsContentProvider } from '@hcworkspace/hcui/content-providers/feature';
import { Observable, of } from 'rxjs';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TakeoffRecommendedFeatureStateServiceInterface } from '@hcworkspace/hcui/takeoff/recommended/feature';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';

@Injectable({ providedIn: 'root' })
export class TakeoffRecommendedFeatureStateService extends TakeoffRecommendedFeatureStateServiceInterface {
  searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  annotationGroups$: Observable<AnnotationGroup[]>;

  constructor(
    private recommendedItems: RecommendedItemsContentProvider,
    private annotationsFacade: AnnotationsFacade
  ) {
    super();
    this.searchProviderConfigs$ = of([this.recommendedItems.contentSearchConfig]);    
    this.annotationGroups$ = this.annotationsFacade.annotationGroups$;
  }

  setCurrentAnnotationGroup(annotationGroup: AnnotationGroup) {
    this.annotationsFacade.setCurrentAnnotationGroup(annotationGroup);
  }
}