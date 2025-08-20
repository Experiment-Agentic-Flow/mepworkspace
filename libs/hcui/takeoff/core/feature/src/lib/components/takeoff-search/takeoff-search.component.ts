import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { ContentSearchOptions, ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TranslocoService } from '@jsverse/transloco';
import { featureScopeName } from '../../transloco.scope';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

@Component({
  selector: 'mep-takeoff-search',
  templateUrl: './takeoff-search.component.html',
  styleUrls: ['./takeoff-search.component.scss'],
  standalone: false
})
export class TakeoffSearchComponent implements OnInit {
  @Input() providerConfigs: ContentSearchProviderConfig[];
  @Input() providerIdentifier: string; // Optional identifier for the provider, used for remembering last used provider
  @Input() enablePaginationMargin = false;
  @Output() takeoffClicked = new EventEmitter<{ providerKey: string; item: any }>();
  @Input() pageSize: number;
  contentSearchOptions = new ContentSearchOptions();

  constructor(
    private translocoService: TranslocoService,
    private authenticateApi: AuthenticateApi
  ) {}

  ngOnInit(): void {
    if(!!this.pageSize) {
      this.contentSearchOptions.searchResults.pageSize = this.pageSize;
    }

    this.contentSearchOptions.providers = this.providerConfigs;

    if(this.providerIdentifier) {
      this.contentSearchOptions.search.rememberLastUsedProvider = true;
      this.contentSearchOptions.search.lastUsedProviderLocalStorageKey = `last-used-provider-takeoff-${this.providerIdentifier}-${this.authenticateApi.userId()}`;
    }

    this.contentSearchOptions.actions.addSearchItem.text =
      this.translocoService.translate(`${featureScopeName}.takeoffSearch.addTakeoffButton`);

      this.contentSearchOptions.searchResults.enablePaginationMargin = this.enablePaginationMargin;
  }

  onContentSearchReady(options: ContentSearchOptions) {
    options?.api?.events.searchItemsAdded$.subscribe((e) => {
      this.takeoffClicked.emit({ providerKey: e.providerKey, item: e.data[0] });
    });
  }
}
