import { Injectable, Inject, OnDestroy } from '@angular/core';
import { Observable, Subject, map, takeUntil } from 'rxjs';
import { AnnotationViewModel } from '../models/annotation-view.model';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { HttpClient } from '@angular/common/http';
import { RecommendedItemViewModel } from '../models/recommended-item.model';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';

@Injectable({
  providedIn: 'root',
})
export class RecommendedItemsSearchService implements OnDestroy {
  destroyed$ = new Subject<void>();

  constructor(
    @Inject(ESTIMATE_LINE_ITEM_BASE_URI) private estimateLineItemBaseURI,
    private httpClient: HttpClient,
    private annotationsApi: AnnotationsApi,
    ) {}

  getAnnotationSourceNames(): Observable<AnnotationViewModel[]> {
    return this.annotationsApi.annotationGroups$.pipe(takeUntil(this.destroyed$),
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

  getRecommendedTakeoffItems(estimateId: string, sourceName: string, annotationGroupId: string): Observable<RecommendedItemViewModel[]> {
    return this.httpClient.get<EstimateLineItem[]>(
      `${this.estimateLineItemBaseURI}/v2/estimatelineitem/records/items-by-annotationsourcename?sourceName=${sourceName}&estimateId=${estimateId}`
    ).pipe(map((items) => {
      const mappedItems = items.map(item => {
        return {
          id: item.id,
          itemId: item.itemId,
          catalog: item.catalog,
          sortOrder: 1,
          itemDescription: item.itemDescription,
          manufacturer: item.manufacturer,
          catalogNumber: item.catalogNumber,
          itemType: item.itemType,
          sizeString: item.sizeString,
          measureType: item.measureType,
          annotationGroupId: annotationGroupId,
          estimateId: item.estimateId,
          unitPrice: item.unitPrice,
          priceQuantity: item.priceQuantity,
          labor: item.labor,
          laborQuantity: item.laborQuantity,
        }
      });

      return mappedItems;
    }));
  }

  ngOnDestroy() {
    this.destroyed$.next();
  }
}
