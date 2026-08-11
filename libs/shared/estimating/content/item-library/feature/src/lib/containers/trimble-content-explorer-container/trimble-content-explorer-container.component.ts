import { Component, OnDestroy, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import {
  ContentSearchOptions,
  ContentSearchProviderConfig,
  SharedContentUnifiedSearchFeatureModule,
} from '@hcworkspace/shared/content/unified-search/feature';
import { Subject, takeUntil } from 'rxjs';
import { TrimbleContentExplorerGridComponent } from '../../components/trimble-content-explorer-grid/trimble-content-explorer-grid.component';
import { TRIMBLE_SEARCH_PROVIDER_CONFIGS } from '../../tokens/search-provider-configs.token';

@Component({
  selector: 'mep-trimble-content-explorer-container',
  standalone: true,
  imports: [SharedContentUnifiedSearchFeatureModule],
  templateUrl: './trimble-content-explorer-container.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './trimble-content-explorer-container.component.scss',
})
export class TrimbleContentExplorerContainerComponent implements OnInit, OnDestroy {
  private readonly searchProviderConfigs$ = inject(TRIMBLE_SEARCH_PROVIDER_CONFIGS);

  contentSearchOptions = new ContentSearchOptions();
  unsubscribe$ = new Subject<void>();

  constructor() {
    this.contentSearchOptions.actions.addSearchItem.isVisible = false;
    this.contentSearchOptions.search.hideProviderDropdown = true;
  }

  ngOnInit() {
    this.searchProviderConfigs$.pipe(takeUntil(this.unsubscribe$)).subscribe((providerConfig) => {
      if (!providerConfig?.length) return;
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
