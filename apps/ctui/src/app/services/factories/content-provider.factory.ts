import { Injectable } from '@angular/core';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { TopazUsElectricalContentProvider } from '@hcworkspace/hcui/content-providers/feature';
import { TopazSearchAdapter } from '@hcworkspace/shared/content-providers/topaz/data-access';
import { Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ContentProviderFactory {
  contentProviders$: Observable<ContentProvider[]>;

  constructor(
    private topazUsElectricalProvider: TopazUsElectricalContentProvider,
    topazContentSearchAdapter: TopazSearchAdapter,
  ) {

    this.topazUsElectricalProvider.contentSearchConfig = {
      providerName: 'Trade Service',
      providerKey: this.topazUsElectricalProvider.providerKey,
      searchAdapter: topazContentSearchAdapter,
      components: {
        resultsComponent: {
          componentConfig: {
            columnDefinitions: this.topazUsElectricalProvider.getGridColumns(false),
          },
        },
      },
    };

    this.contentProviders$ = of([this.topazUsElectricalProvider]);
  }
}
