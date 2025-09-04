import { View } from '@hcworkspace/livecount/mep-grid-views/model';
import { AnnotationGroup, AnnotationGroupSaveObject } from '@hcworkspace/shared/estimating/annotations/model';
import { Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract currentAnnotation$: Observable<AnnotationGroup>;
  abstract currentAnnotationLinkedQty$: Observable<Quantities>;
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
  abstract setSelectedView(view: View);
  abstract setIsGridUpdated(isUpdated: boolean);
  abstract getAllDocumentNames();
}
