import { AnnotationGroup, UnlinkTakeoffId } from '@hcworkspace/shared/estimating/annotations/model';
import { Observable } from 'rxjs';

export abstract class StateService {

  // abstract annotationLength$: Observable<number>;
  // abstract annotationCount$: Observable<{ counted: number; totalCount: number }>;
  abstract annotationGroups$: Observable<AnnotationGroup[]>;
  abstract annotationsSaved$: Observable<{annotationGroupIds: string[]; correlationId: string;}>;
  abstract currentAnnotation$: Observable<AnnotationGroup>;
  
  abstract linkAnnotationGroup(groupId: string, takeoffId: string);
  abstract unlinkTakeoffs(unlinkTakeoffIds: UnlinkTakeoffId[]);
  abstract getAnnotationGroupLength(annotationGroup: AnnotationGroup): number;
  abstract getAnnotationGroupCount(annotationGroup: AnnotationGroup): number;
  abstract getAnnotationGroupArea(annotationGroup: AnnotationGroup): number;
}   
