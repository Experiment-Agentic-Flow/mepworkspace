import { Injectable, Signal } from '@angular/core';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import {
  TrimbleLibraryContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { ItemLibraryContentProvider } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Observable, Subject, of } from 'rxjs';
import { filter, map, takeUntil } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ContentProviderFactory {
  readonly unsubscribe$ = new Subject<void>();

  contentProviders$: Observable<ContentProvider[]>;
  favoritesContentProviders$: Observable<ContentProvider[]>;
  searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  libraryTakeoffProviders$: Observable<ContentProvider[]>;

  constructor(
    private estimatesFacade: EstimatesFacade,
    private itemLibraryProvider: ItemLibraryContentProvider,
    private trimbleLibraryContentProvider: TrimbleLibraryContentProvider,
  ) {

    this.libraryTakeoffProviders$ = this.estimatesFacade.selectedEstimate$.pipe(
      filter((estimate) => !!estimate),
      takeUntil(this.unsubscribe$),
      map((_) => {
        return this.getLibraryContentProviders();
      })
    );

    this.contentProviders$ = this.estimatesFacade.selectedEstimate$.pipe(
      filter((estimate) => !!estimate),
      takeUntil(this.unsubscribe$),
      map((_) => {
        return this.getLibraryContentProviders();
      })
    );
  }

  private getLibraryContentProviders(): ContentProvider[] {
    const contentProviders: ContentProvider[] = [];
    contentProviders.push(this.trimbleLibraryContentProvider);
    contentProviders.push(this.itemLibraryProvider);
    return contentProviders;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
