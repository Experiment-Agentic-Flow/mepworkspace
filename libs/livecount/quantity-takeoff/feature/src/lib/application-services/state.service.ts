import { View } from '@hcworkspace/livecount/mep-grid-views/model';
import { AnnotationGroup, AnnotationGroupSaveObject } from '@hcworkspace/shared/estimating/annotations/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Observable } from 'rxjs';
// c
export abstract class StateService {
  abstract selectedEstimateId$: Observable<string>;
  abstract activeDrawingId$: Observable<string>;
  abstract userId$: Observable<string>;
  abstract isAnnotationGroupDeleted$: Observable<boolean>;
  abstract isAnnotationGroupDeletionFailed$: Observable<boolean>;
  abstract annotationsSaved$: Observable<{
    annotationGroupIds: string[];
    drawingId: string;
    replacedAnnotationGroups: AnnotationGroup[];
    correlationId: string;
  }>;

  abstract views$: Observable<View[]>;
  abstract selectedView$: Observable<View>;
  abstract isGridViewUpdated$: Observable<boolean>;
  abstract activeDrawing$: Observable<Drawing>;
  abstract loadAnnotationsForDrawing(drawingId: string);
  abstract saveAnnotationGroups(annotationGroups: AnnotationGroupSaveObject[]);
  abstract deleteAnnotationGroupsByQuantityTakeoffIds(quantityTakeoffIds: string[]);

  abstract loadSelectedViewGridConfig;
  abstract showCreateViewDialog(show: boolean);
  abstract setIsGridUpdated(isUpdated: boolean);
  abstract getAllDocumentNames();
}
