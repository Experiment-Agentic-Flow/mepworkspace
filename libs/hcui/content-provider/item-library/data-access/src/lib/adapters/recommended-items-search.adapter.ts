import { Injectable } from '@angular/core';
import {
  ContentSearchAdapter,
  SearchFilterCategory,
  SearchParams,
  SearchResults,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { Guid } from 'guid-typescript';
import { RecommendedItemsSearchService } from '../services/recommended-items-search.service';
import { AnnotationViewModel } from '../models/annotation-view.model';

@Injectable({ providedIn: 'root' })
export class RecommendedItemsSearchAdapter implements ContentSearchAdapter {
  paginationMode: 'client' | 'server' = 'client';
  filterCategoriesSupported = true;
  keywordSearchSupported = false;
  resultsFilteringSupported = false;

  constructor(private recommendedItemsSearchService: RecommendedItemsSearchService) {}

  runSearchQuery(searchParams: SearchParams): Observable<SearchResults> {
    //Still to implement
    return of({ data: [] });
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
      id: Guid.create().toString(),
    };
  }
}