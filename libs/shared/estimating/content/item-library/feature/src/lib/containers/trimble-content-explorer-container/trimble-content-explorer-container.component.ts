import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import {
  ContentSearchOptions,
  ContentSearchProviderConfig,
  SharedContentUnifiedSearchFeatureModule,
} from '@hcworkspace/shared/content/unified-search/feature';
import { Subject, takeUntil } from 'rxjs';
import { TrimbleContentExplorerGridComponent } from '../../components/trimble-content-explorer-grid/trimble-content-explorer-grid.component';
import { TrimbleContentExplorerSearchConfigFactory } from '../services/factories/trimble-content-explorer-search-config.factory';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-trimble-content-explorer-container',
  standalone: true,
  imports: [SharedContentUnifiedSearchFeatureModule],
  templateUrl: './trimble-content-explorer-container.component.html',
  styleUrl: './trimble-content-explorer-container.component.scss',
})
export class TrimbleContentExplorerContainerComponent implements OnInit, OnDestroy {
  private readonly trimbleContentExplorerSearchConfigFactory = inject(
    TrimbleContentExplorerSearchConfigFactory
  );

  contentSearchOptions = new ContentSearchOptions();
  unsubscribe$ = new Subject<void>();
  searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;

  constructor() {
    this.contentSearchOptions.actions.addSearchItem.isVisible = false;
    this.contentSearchOptions.search.hideProviderDropdown = true;
    this.searchProviderConfigs$ = this.trimbleContentExplorerSearchConfigFactory.getSearchConfigs();
  }

  ngOnInit() {
    this.searchProviderConfigs$.pipe(takeUntil(this.unsubscribe$)).subscribe((providerConfig) => {
      this.contentSearchOptions.providers = providerConfig;
      this.contentSearchOptions.providers[0].components.resultsComponent.componentOverride =
        TrimbleContentExplorerGridComponent;
    });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
