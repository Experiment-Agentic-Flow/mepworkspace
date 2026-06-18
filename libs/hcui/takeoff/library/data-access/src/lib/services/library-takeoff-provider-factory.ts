import { Injectable } from '@angular/core';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import {
  TrimbleLibraryContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';
import { ItemLibraryContentProvider } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Observable } from 'rxjs';
import { filter, map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class LibraryTakeoffProviderFactory {
  contentProviders$: Observable<ContentProvider[]>;

  constructor(
    private estimatesFacade: EstimatesFacade,
    private itemLibraryProvider: ItemLibraryContentProvider,
    private trimbleLibraryContentProvider: TrimbleLibraryContentProvider
  ) {
    this.contentProviders$ = this.estimatesFacade.selectedEstimate$.pipe(
      filter((estimate) => !!estimate),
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
}
