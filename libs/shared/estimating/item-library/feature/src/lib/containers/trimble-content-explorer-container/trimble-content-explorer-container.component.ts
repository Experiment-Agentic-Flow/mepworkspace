import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { ContentSearchOptions, SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { Subject, takeUntil } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TrimbleContentExplorerGridComponent } from '../../components/trimble-content-explorer-grid/trimble-content-explorer-grid.component';

@Component({
  selector: 'mep-trimble-content-explorer-container',
  standalone: true,
  imports: [CommonModule, SharedContentUnifiedSearchFeatureModule],
  templateUrl: './trimble-content-explorer-container.component.html',
  styleUrl: './trimble-content-explorer-container.component.scss',
})
export class TrimbleContentExplorerContainerComponent implements OnInit, OnDestroy {
  contentSearchOptions = new ContentSearchOptions();
  unsubscribe$ = new Subject<void>();

  constructor(
    private stateService: StateService,
  ) {
    this.contentSearchOptions.actions.addSearchItem.isVisible = false;
    this.contentSearchOptions.search.hideProviderDropdown = true;
  }

  ngOnInit() {
    this.stateService.searchProviderConfigs$.pipe(takeUntil(this.unsubscribe$)).subscribe((providerConfig) => {
      this.contentSearchOptions.providers = providerConfig;
      this.contentSearchOptions.providers[0].components.resultsComponent.componentOverride = TrimbleContentExplorerGridComponent;
      this.contentSearchOptions.searchResults.enableCustomFiltering = true;
    });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
