import { Injectable } from '@angular/core';
import { Observable, map, take } from 'rxjs';
import { AnnotationViewModel } from '../models/annotation-view.model';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class RecommendedItemsSearchService {
  constructor(
    private stateService: StateService
    ) {}

  getAnnotationSourceNames(): Observable<AnnotationViewModel[]> {
    return this.stateService.annotationGroups$.pipe(take(1),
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
        return results.sort((a, b) => a.sourceName.localeCompare(b.sourceName));
      }));
  }
}