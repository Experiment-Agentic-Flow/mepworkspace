import { Injectable } from '@angular/core';
import {
  ContentSearchAdapter,
  SearchFilterCategory,
  SearchParams,
  SearchResults,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { Observable, of } from 'rxjs';
import { map, mergeMap, toArray } from 'rxjs/operators';
import { RecommendedItemsSearchService } from '../services/recommended-items-search.service';
import { AnnotationViewModel } from '../models/annotation-view.model';
import { ActiveCanvas, CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';

@Injectable({ providedIn: 'root' })
export class RecommendedItemsSearchAdapter implements ContentSearchAdapter {
  paginationMode: 'client' | 'server' = 'client';
  filterCategoriesSupported = true;
  keywordSearchSupported = false;
  resultsFilteringSupported = false;
  categorySearchLevel?: 'leaf' | 'all' = 'all';
  selectionInProgress = false;

  constructor(
    private recommendedItemsSearchService: RecommendedItemsSearchService,
    private canvasManager: CanvasManager
    ) {}

  runSearchQuery(searchParams: SearchParams): Observable<SearchResults> {   
    let filter;

    if (searchParams?.filters?.length > 0) {
      filter = searchParams.filters[searchParams.filters.length - 1];
    }

    if (filter?.filterKey) {
      if (!this.selectionInProgress){
        ActiveCanvas.canvas.discardActiveObject();
        this.canvasManager.selectObjectsByGroupId(filter.id, false);
        this.selectionInProgress = true;
      }
      return this.recommendedItemsSearchService.getRecommendedTakeoffItems(filter.filterKey, filter.id).pipe(
        mergeMap((r) => r),
        toArray(),
        map((results) => {
          this.selectionInProgress = false;
          return { data: results };
        })
      );
    }
    else{
      return of({ data: [] });
    }
  }

  loadFilterCategories(): Observable<SearchFilterCategory[]> {
    return this.recommendedItemsSearchService.getAnnotationSourceNames().pipe(
      map((annotations) => {
        const mapped = annotations.map((annotation) => this.mapAnnotationToFilterCategory(annotation));
        return mapped;
      })
    );
  }

  loadFilterSubCategories(filterKey: string, filterValue: any): Observable<SearchFilterCategory[]> {
      // Do not show recommended items as subcategories
      return of([]);
  }

  private mapAnnotationToFilterCategory(annotation: AnnotationViewModel): SearchFilterCategory {
    return {
      filterKey: annotation.sourceName,
      filterHeading: `${annotation.sourceName} (${annotation.count})`,
      hasChildren: false,
      id: annotation.annotationGroupId,
    };
  }
}