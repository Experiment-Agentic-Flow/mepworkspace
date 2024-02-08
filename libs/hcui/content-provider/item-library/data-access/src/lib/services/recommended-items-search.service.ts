import { Injectable, Inject } from '@angular/core';
import { Observable, map, take } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { MyContentDataAccessConfig } from '../config/my-content-access.config';
import { FavoriteItemViewModel } from '@hcworkspace/hcui/item-manager/model';
import { AnnotationViewModel } from '../models/annotation-view.model';
import { StateService } from '../application-services/state.service';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

@Injectable({
  providedIn: 'root',
})
export class RecommendedItemsSearchService {
  constructor(
    @Inject(ESTIMATE_LINE_ITEM_BASE_URI) private estimateLineItemBaseURI,
    private config: MyContentDataAccessConfig, 
    private httpClient: HttpClient,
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
        return results;
      }));
  }

  getRecommendedTakeoffItems(sourceName: string): Observable<FavoriteItemViewModel[]> {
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
        }
      });
      return mappedItems;

    }));
  }
}