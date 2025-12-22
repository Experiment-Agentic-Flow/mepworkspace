import { Injectable } from '@angular/core';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import {
  TrimbleLibraryAssembliesContentProvider,
  TrimbleLibraryContentProvider,
  TrimbleLibraryWorkbenchAssembliesContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { ItemLibraryContentProvider } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { Observable, Subject, of } from 'rxjs';
import { filter, map, takeUntil } from 'rxjs/operators';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Injectable({
  providedIn: 'root',
})
export class ContentProviderFactory {
  readonly unsubscribe$ = new Subject<void>();

  contentProviders$: Observable<ContentProvider[]>;
  assemblyFavoritesContentProviderConfigs$: Observable<ContentSearchProviderConfig[]>;


  constructor(
    private estimatesApi: EstimatesApi,
    private itemLibraryProvider: ItemLibraryContentProvider,
    private trimbleLibraryContentProvider: TrimbleLibraryContentProvider,
    private trimbleLibraryAssembliesContentProvider: TrimbleLibraryAssembliesContentProvider,
    private trimbleLibraryWorkbenchAssembliesContentProvider :TrimbleLibraryWorkbenchAssembliesContentProvider
  ) {

    this.contentProviders$ = this.estimatesApi.selectedEstimate$.pipe(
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
    contentProviders.push(this.trimbleLibraryAssembliesContentProvider);
    contentProviders.push(this.trimbleLibraryWorkbenchAssembliesContentProvider);
    return contentProviders;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
