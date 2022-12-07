import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup, UnlinkTakeoffId } from '@hcworkspace/shared/estimating/annotations/model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EcuiSharedTakeoffCalculatorStateService extends StateService {
  annotationLength$: Observable<number>;
  annotationCount$: Observable<{ counted: number; totalCount: number; }>;
  annotationGroups$: Observable<AnnotationGroup[]>;
  annotationsSaved$: Observable<{ annotationGroupIds: string[]; correlationId: string; }>;
  
  constructor(private annotationsFacade: AnnotationsFacade) { 
    super();

    this.annotationLength$ = annotationsFacade.annotationLength$;
    this.annotationCount$ = annotationsFacade.annotationCount$;
    this.annotationGroups$ = annotationsFacade.annotationGroups$;
    this.annotationsSaved$ = annotationsFacade.annotationsSaved$;
  }
  
  linkAnnotationGroup(groupId: string, takeoffId: string) {
    this.annotationsFacade.linkAnnotationGroup(groupId, takeoffId);
  }

  unlinkTakeoffs(unlinkTakeoffIds: UnlinkTakeoffId[]) {
    this.annotationsFacade.unlinkTakeoffs(unlinkTakeoffIds);
  }
}
