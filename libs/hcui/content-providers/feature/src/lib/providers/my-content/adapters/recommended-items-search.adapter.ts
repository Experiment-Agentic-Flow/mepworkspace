import { Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ContentSearchAdapter,
  SearchFilterCategory,
  SearchParams,
  SearchResults,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { ActiveCanvas } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { Observable, of } from 'rxjs';
import { map, mergeMap, toArray } from 'rxjs/operators';
import { StateService } from '../../../application-services/state.service';
import { AnnotationViewModel } from '../models/annotation-view.model';
import { RecommendedItemsSearchService } from '../services/recommended-items-search.service';

@Injectable({ providedIn: 'root' })
export class RecommendedItemsSearchAdapter implements ContentSearchAdapter {
  paginationMode: 'client' | 'server' = 'client';
  filterCategoriesSupported = true;
  keywordSearchSupported = false;
  resultsFilteringSupported = false;
  categorySearchLevel?: 'leaf' | 'all' = 'all';
  selectionInProgress = false;
  selectedEstimateId = '';

  constructor(
    private recommendedItemsSearchService: RecommendedItemsSearchService,
    private stateService: StateService,
    private graphicalTakeoffApi: SharedGraphicalTakeoffApi
  ) {
    this.stateService.selectedEstimate$.pipe(takeUntilDestroyed()).subscribe((selectedEstimate) => {
      if (selectedEstimate) {
        this.selectedEstimateId = selectedEstimate.id;
      }
    });
  }

  runSearchQuery(searchParams: SearchParams): Observable<SearchResults> {
    let filter: SearchFilterCategory;

    if (searchParams?.filters?.length > 0) {
      filter = searchParams.filters[searchParams.filters.length - 1];
    }

    if (filter?.filterKey) {
      if (!this.selectionInProgress) {
        ActiveCanvas.canvas.discardActiveObject();
        this.graphicalTakeoffApi.selectAnnotationsByGroupIds([filter.id], false);
        this.selectionInProgress = true;
      }
      return this.recommendedItemsSearchService
        .getRecommendedTakeoffItems(this.selectedEstimateId, filter.filterKey, filter.id)
        .pipe(
          mergeMap((r) => r),
          toArray(),
          map((results) => {
            this.selectionInProgress = false;
            return { data: results };
          })
        );
    } else {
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
