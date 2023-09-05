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
    abstract userSettings$: Observable<any>;
    abstract loadGridState();

    abstract createAnnotationGroup(payload: any);
    abstract resetCurrentTakeoff();
    abstract loadAnnotationsForDrawing(drawingId: string);
    abstract saveAnnotationGroups(annotationGroups: AnnotationGroupSaveObject[]);
    abstract deleteAnnotationGroupByQuantityTakeoffId(quantityTakeoffId: string);
    abstract toggleCreateViewDialog(toggleDialog: boolean);
    abstract loadUserSettings(); 
    abstract updateUserSettings(propertyPath: string, payload: any);
}
