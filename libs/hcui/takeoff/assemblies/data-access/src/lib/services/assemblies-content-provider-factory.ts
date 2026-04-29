import { Injectable } from '@angular/core';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { filter, map, Observable, of, Subject, takeUntil } from 'rxjs';
import {
  TrimbleLibraryAssembliesContentProvider,
  TrimbleLibraryContentProvider,
  TrimbleLibrarySeededWorkbenchAssembliesContentProvider,
  TrimbleLibraryWorkbenchAssembliesContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ItemLibraryContentProvider } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';

@Injectable({
  providedIn: 'root',
})
export class AssembliesContentProviderFactory {
  readonly unsubscribe$ = new Subject<void>();

  assembliesContentProviders$: Observable<ContentProvider[]>;
  libraryContentProviders$: Observable<ContentProvider[]>;

  constructor(
    private trimbleLibraryAssembliesContentProvider: TrimbleLibraryAssembliesContentProvider,
    private trimbleLibraryWorkbenchAssembliesContentProvider: TrimbleLibraryWorkbenchAssembliesContentProvider,
    private trimbleLibrarySeededWorkbenchAssembliesContentProvider: TrimbleLibrarySeededWorkbenchAssembliesContentProvider,
    private trimbleLibraryContentProvider: TrimbleLibraryContentProvider,
    private itemLibraryProvider: ItemLibraryContentProvider,
    private estimatesApi: EstimatesApi
  ) {
    this.assembliesContentProviders$ = of(this.getAssembliesContentProviders());

    this.libraryContentProviders$ = this.estimatesApi.selectedEstimate$.pipe(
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

  private getAssembliesContentProviders() {
    const contentProviders: ContentProvider[] = [];
    contentProviders.push(this.trimbleLibraryAssembliesContentProvider);
    contentProviders.push(this.trimbleLibraryWorkbenchAssembliesContentProvider);
    contentProviders.push(this.trimbleLibrarySeededWorkbenchAssembliesContentProvider);

    return contentProviders;
  }
}
