import { Injectable, OnDestroy } from '@angular/core';
import { Observable, Subject, map, take, takeUntil } from 'rxjs';
import { AnnotationViewModel } from '../models/annotation-view.model';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class RecommendedItemsSearchService implements OnDestroy {
  destroyed$ = new Subject<void>();
  
  constructor(
    private stateService: StateService
    ) {}

  getAnnotationSourceNames(): Observable<AnnotationViewModel[]> {
    return this.stateService.annotationGroups$.pipe(takeUntil(this.destroyed$),
      map((annotationGroups) => {
        const results = [];
        annotationGroups.forEach(annotationGroup => { 
          if(!!annotationGroup.sourceName) {
            results.push({
              annotationGroupId: annotationGroup.id,
              sourceName: annotationGroup.sourceName,
              count: annotationGroup.annotations.length
            });
          }
        });
       
        return results.sort((a, b) => {
          if (a.sourceName.localeCompare(b.sourceName) === 0){
            return a.count - b.count;
          }
          return a.sourceName.localeCompare(b.sourceName);      
        });
      }));
  }

  ngOnDestroy() {
    this.destroyed$.next();
  }
}