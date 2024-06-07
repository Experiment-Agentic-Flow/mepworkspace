import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContentSearchOptions, ContentSearchProviderConfig, SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { take } from 'rxjs';
import { TrimbleItemLibraryGridComponent } from '../trimble-item-library-grid/trimble-item-library-grid.component';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-trimble-item-library',
  standalone: true,
  imports: [CommonModule, SharedContentUnifiedSearchFeatureModule],
  templateUrl: './trimble-item-library.component.html',
  styleUrl: './trimble-item-library.component.scss',
})
export class TrimbleItemLibraryComponent implements OnInit {
  contentSearchOptions = new ContentSearchOptions();

  @Output() takeoffClicked = new EventEmitter<{ providerKey: string; item: any }>();

  constructor(
    private stateService: StateService,
  ) {
    this.contentSearchOptions.actions.addSearchItem.isVisible = false;
    this.contentSearchOptions.search.hideProviderDropdown = true;
  }

  ngOnInit() {
    this.stateService.contentProviders$.pipe(take(1)).subscribe((contentProviders) => {
      this.contentSearchOptions.providers = contentProviders.map((p) => p.contentSearchConfig);
      this.contentSearchOptions.providers[0].components.resultsComponent.componentOverride = TrimbleItemLibraryGridComponent;
    });
  }

  onContentSearchReady(options: ContentSearchOptions) {
    options?.api?.events.searchItemsAdded$.subscribe((e) => {
      this.takeoffClicked.emit({ providerKey: e.providerKey, item: e.data[0] });
    });
  }
}
