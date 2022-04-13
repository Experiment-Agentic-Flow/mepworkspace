import { Injectable } from '@angular/core';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { ContentProvider, Discriminator } from '@hcworkspace/data-models/estimate-models';
import { TopazCaElectricalContentProvider, TopazUsElectricalContentProvider } from '@hcworkspace/hcui/content-providers/feature';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest, Observable } from 'rxjs';
import { map, take, filter } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ContentProviderFactory {
  contentProviders$: Observable<ContentProvider[]>;

  constructor(
    private topazUsElectricalProvider: TopazUsElectricalContentProvider,
    private topazCaElectricalProvider: TopazCaElectricalContentProvider,
    private appSettingsFacade: ApplicationSettingsFacade,
    private translocoService: TranslocoService
  ) {

    this.contentProviders$ = combineLatest([
      this.appSettingsFacade.region$,
    ]).pipe(
      map(([region]) => this.getContentProviders(
        region
      ))
    );
  }

  private getContentProviders(region) {
    const contentProviders: ContentProvider[] = [];
    if (region === Discriminator.CA) {
      contentProviders.push(this.topazCaElectricalProvider);
    } else {
      contentProviders.push(this.topazUsElectricalProvider);
    }
    return contentProviders;
  }
}
