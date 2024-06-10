import { Observable } from 'rxjs';
import {
  AnnotationGroup,
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';

export abstract class StateService {
  abstract accessToken$: Observable<string>;
  abstract featureAutomaticFittings$: Observable<boolean>;
  abstract featureAssemblyItemsEnhancements$: Observable<boolean>;
  abstract isFittingGenerationEnabled$: Observable<boolean>;
  abstract currentAnnotation$: Observable<AnnotationGroup>;
  abstract addConnector(
    currentAnnotationId: string,
    currentAnnotationDescription: string,
    connector: LengthTakeoffCircleAnnotation,
    line: LengthTakeoffLineAnnotation
  );
  abstract removeLastConnector();
  abstract clearSolutionsFromState();
}
