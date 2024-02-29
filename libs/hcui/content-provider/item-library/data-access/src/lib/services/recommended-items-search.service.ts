import { Injectable, Inject, OnDestroy } from '@angular/core';
import { Observable, Subject, map, takeUntil } from 'rxjs';
import { AnnotationViewModel } from '../models/annotation-view.model';
import { StateService } from '../application-services/state.service';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { HttpClient } from '@angular/common/http';
import { RecommendedItemViewModel } from '../models/recommended-item.model';

@Injectable({
  providedIn: 'root',
})
export class RecommendedItemsSearchService implements OnDestroy {
  destroyed$ = new Subject<void>();
  
  constructor(
    @Inject(ESTIMATE_LINE_ITEM_BASE_URI) private estimateLineItemBaseURI,
    private stateService: StateService,
    private httpClient: HttpClient,
    ) {}

  getAnnotationSourceNames(): Observable<AnnotationViewModel[]> {
    return this.stateService.annotationGroups$.pipe(takeUntil(this.destroyed$),
      map((annotationGroups) => {
        const results = [];
        annotationGroups.forEach(annotationGroup => { 
          if(!!annotationGroup.sourceName && !annotationGroup.estimateLineItemId) {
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

  getRecommendedTakeoffItems(sourceName: string, annotationGroupId: string): Observable<RecommendedItemViewModel[]> {
    return this.httpClient.get<EstimateLineItem[]>(
      `${this.estimateLineItemBaseURI}/v2/estimatelineitem/records/items-by-annotationsourcename/${sourceName}`
    ).pipe(map((items) => {
      const mappedItems = items.map(item => {
        return {
          id: item.id,
          sourceId: item.itemId,
          source: item.catalog,
          sortOrder: 1,
          description: item.itemDescription,
          manufacturer: item.manufacturer,
          catalogNumber: item.catalogNumber,
          itemType: item.itemType,
          size: item.sizeString,
          annotationGroupId: annotationGroupId
        }
      });

      //return mappedItems;

      //To fix for now the issue with duplicate items.
      //Can be removed when bug https://jira.trimble.tools/browse/HON-25478 is complete
      const distinctItems = mappedItems.filter(
        (item, i, arr) => arr.findIndex(t => t.sourceId === item.sourceId) === i
      );

     return distinctItems;
    }));
  }

  ngOnDestroy() {
    this.destroyed$.next();
  }
}