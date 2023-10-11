import { View } from '@hcworkspace/livecount/mep-grid-views/model';
import { AnnotationGroup, AnnotationGroupSaveObject } from '@hcworkspace/shared/estimating/annotations/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract currentAnnotation$: Observable<AnnotationGroup>;
  abstract currentAnnotationQuantities$;
  abstract selectedEstimateId$: Observable<string>;
  abstract activeDrawingId$: Observable<string>;
  abstract userId$: Observable<string>;
  abstract isAnnotationGroupDeleted$: Observable<boolean>;
  abstract isAnnotationGroupDeletionFailed$: Observable<boolean>;

  abstract views$: Observable<View[]>;
  abstract selectedView$: Observable<View>;
  abstract createdView$: Observable<View>;
  abstract isGridViewUpdated$: Observable<boolean>;
  abstract isApplicationSettingsGroupExists$: Observable<boolean>;

  abstract createAnnotationGroup(payload: any);
  abstract resetCurrentTakeoff();
  abstract loadAnnotationsForDrawing(drawingId: string);
  abstract saveAnnotationGroups(annotationGroups: AnnotationGroupSaveObject[]);
  abstract deleteAnnotationGroupsByQuantityTakeoffIds(quantityTakeoffIds: string[]);

  abstract loadSelectedViewGridConfig;
  abstract showCreateViewDialog(show: boolean);
  abstract getAllMepGridViews();
  abstract saveMepGridView(view: View);
  abstract updateMepGridView(id: string, propertyPath: string, value: any);
  abstract setSelectedView(view: View);
  abstract checkApplicationSettingsGroupExists();
  abstract setIsGridUpdated(isUpdated: boolean);
}
