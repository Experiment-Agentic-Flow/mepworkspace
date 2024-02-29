import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Observable } from 'rxjs';

export abstract class TakeoffRecommendedFeatureStateServiceInterface {  
  abstract searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  abstract annotationGroups$: Observable<AnnotationGroup[]>;
  abstract setCurrentAnnotationGroup(annotationGroup: AnnotationGroup);
}