import { Injectable } from '@angular/core';
import { DiscoveryNAElectricalContentProvider } from '@hcworkspace/ctui/content-providers/feature';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AssembliesContentProviderFactory {
  contentProviders$: Observable<ContentProvider[]>;

  constructor(private discoveryElectricalProvider: DiscoveryNAElectricalContentProvider) {
    this.contentProviders$ = of([this.discoveryElectricalProvider]);
  }
}
