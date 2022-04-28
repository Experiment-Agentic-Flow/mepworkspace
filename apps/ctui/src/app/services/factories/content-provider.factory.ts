import { Injectable } from '@angular/core';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { ContentProvider, Discriminator } from '@hcworkspace/data-models/estimate-models';
import { TopazCaElectricalContentProvider, TopazUsElectricalContentProvider } from '@hcworkspace/hcui/content-providers/feature';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest, Observable, of } from 'rxjs';
import { map, take, filter } from 'rxjs/operators';
import { TopazSearchAdapter } from '@hcworkspace/shared/content-providers/topaz/data-access';

@Injectable({
  providedIn: 'root',
})
export class ContentProviderFactory {
  contentProviders$: Observable<ContentProvider[]>;

  constructor(
    private topazUsElectricalProvider: TopazUsElectricalContentProvider,
    topazContentSearchAdapter: TopazSearchAdapter,
    private topazCaElectricalProvider: TopazCaElectricalContentProvider,
    private appSettingsFacade: ApplicationSettingsFacade,
  ) {
    //TODO: Remove the hardcoded provider
    // this.contentProviders$ = combineLatest([
    //   this.appSettingsFacade.region$,
    // ]).pipe(
    //   map(([region]) => this.getContentProviders(
    //     region
    //   ))
    // );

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
  // private getContentProviders(region) {
  //   const contentProviders: ContentProvider[] = [];
  //   if (region === Discriminator.CA) {
  //     contentProviders.push(this.topazCaElectricalProvider);
  //   } else {
  //     contentProviders.push(this.topazUsElectricalProvider);
  //   }
  //   return contentProviders;
  // }
}
