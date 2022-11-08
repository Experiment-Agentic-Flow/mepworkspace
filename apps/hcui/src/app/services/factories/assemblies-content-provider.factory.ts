import { Injectable } from '@angular/core';
import { DiscoveryElectricalContentProvider } from '@hcworkspace/ctui/content-providers/feature';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { Observable, of, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AssembliesContentProviderFactory {
  contentProviders$: Observable<ContentProvider[]>;

  constructor(
    private discoveryElectricalProvider: DiscoveryElectricalContentProvider,
  ) {
    this.contentProviders$ = of([this.discoveryElectricalProvider]);
  }
}
