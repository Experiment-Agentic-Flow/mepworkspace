import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContentSearchOptions, SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { StateService } from '../../application-services/state.service';
import { take } from 'rxjs';
import { TrimbleContentExplorerGridComponent } from '../../components/trimble-content-explorer-grid/trimble-content-explorer-grid.component';

@Component({
  selector: 'mep-trimble-content-explorer-container',
  standalone: true,
  imports: [CommonModule, SharedContentUnifiedSearchFeatureModule],
  templateUrl: './trimble-content-explorer-container.component.html',
  styleUrl: './trimble-content-explorer-container.component.scss',
})
export class TrimbleContentExplorerContainerComponent {
  contentSearchOptions = new ContentSearchOptions();

  constructor(
    private stateService: StateService,
  ) {
    this.contentSearchOptions.actions.addSearchItem.isVisible = false;
    this.contentSearchOptions.search.hideProviderDropdown = true;
  }

  ngOnInit() {
    this.stateService.contentProviders$.pipe(take(1)).subscribe((contentProviders) => {
      this.contentSearchOptions.providers = contentProviders.map((p) => p.contentSearchConfig);
      this.contentSearchOptions.providers[0].components.resultsComponent.componentOverride = TrimbleContentExplorerGridComponent;
    });
  }
}
