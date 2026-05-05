import { Component, EventEmitter, Input, OnInit, Output, Signal } from '@angular/core';
import { Observable } from 'rxjs';
import { map, take, withLatestFrom } from 'rxjs/operators';
import { ContentSearchOptions } from '../../models/content-search-options';
import {
  ResultFilterEffects,
  ResultFilterFacade,
  ScopedStore,
  ScopeService,
  SearchAdapterRegistryService,
  SearchEffects,
  SearchFacade,
  SearchFilterEffects,
  SearchFilterFacade,
  SearchProviderFacade,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { EventPublisherService } from '../../services/event-publisher.service';
import { ContentSearchService } from '../../services/content-search.service';
import { ContentSearchEventKeys } from '../../models/events/content-search-event-keys';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../../unified-search-flags';
import { IOutputData } from 'angular-split';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-content-search',
  templateUrl: './content-search.component.html',
  styleUrls: ['./content-search.component.scss'],
  providers: [
    ContentSearchService,
    EventPublisherService,
    ScopedStore,
    ScopeService,
    SearchFacade,
    SearchFilterFacade,
    SearchProviderFacade,
    SearchFilterEffects,
    SearchEffects,
    ResultFilterFacade,
    ResultFilterEffects,
    SearchAdapterRegistryService,
  ],
  standalone: false,
})
export class ContentSearchComponent implements OnInit {
  @Input() options: ContentSearchOptions = new ContentSearchOptions();
  @Output() searchReady = new EventEmitter<any>();

  showSearchFilterPanel$: Observable<boolean>;
  showBreadcrumb$: Observable<boolean>;
  showSearchPanel$: Observable<boolean>;
  showSearchResultsToolbar$: Observable<boolean>;
  isResultFilterPanelOpen$: Observable<boolean>;
  isFeatureScopeAdded = false;
  minSliderWidth = '285';
  maxSliderWidth = '855';
  currentSliderWidth = '285';
  localStorageName = 'mep-content-search-slider-width';
  filterKey: string;

  readonly newTopazResultsFilterEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_DEV_FilterTopazResults
  );

  constructor(
    private contentSearchService: ContentSearchService,
    private eventPublisherService: EventPublisherService,
    private scopeService: ScopeService,
    private searchEffects: SearchEffects,
    private filterEffects: SearchFilterEffects,
    private searchProviderFacade: SearchProviderFacade,
    private searchFacade: SearchFacade,
    private searchFilterFacade: SearchFilterFacade,
    private resultFilterFacade: ResultFilterFacade,
    private resultFilterEffects: ResultFilterEffects,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    this.showSearchPanel$ = this.searchProviderFacade.selectedSearchProvider$.pipe(
      map((provider) => provider.searchAdapter.keywordSearchSupported)
    );

    this.isResultFilterPanelOpen$ = this.resultFilterFacade.isPanelOpen$;

    this.showSearchFilterPanel$ = this.searchProviderFacade.selectedSearchProvider$.pipe(
      map((provider) => provider.searchAdapter.filterCategoriesSupported)
    );

    this.showSearchResultsToolbar$ = this.searchFacade.totalResultsCount$.pipe(
      map((totalResultsCount) => totalResultsCount > 0)
    );

    this.searchFilterFacade.selectedFilterCategories$.pipe(takeUntilDestroyed()).subscribe((filters) => {
      this.filterKey = filters.length > 0 ? filters[filters.length - 1].filterKey : null;
    });
  }

  ngOnInit() {
    this.currentSliderWidth = localStorage.getItem(this.localStorageName) ?? this.currentSliderWidth;
    this.scopeService.addFeatureScope([this.searchEffects, this.filterEffects, this.resultFilterEffects]);

    // Load local storage provider key if available and rememberLastUsedProvider is enabled
    if (this.options.search.rememberLastUsedProvider) {
      const lastUsedProviderKey = localStorage.getItem(this.options.search.lastUsedProviderLocalStorageKey);
      if (lastUsedProviderKey) {
        this.options.selectedProviderKey = lastUsedProviderKey;
      }
    }
    this.contentSearchService.addSearchProviders(this.options.providers, this.options.selectedProviderKey);
    this.isFeatureScopeAdded = true;
    this.options.actions.resultsFilterIcon.isVisible = !this.newTopazResultsFilterEnabled();
  }

  ngAfterViewInit() {
    this.options.api = this.contentSearchService;
    this.searchReady.emit(this.options);
  }

  onAddItem() {
    this.publishAddSearchItem();
  }

  onCreateItem() {
    this.eventPublisherService.publishEvent(ContentSearchEventKeys.actions.createNewItem, null);
  }

  onItemSelected = (e: { actionKey: string; args: any }) => {
    this.eventPublisherService.publishEvent(e.actionKey, e.args);
  };

  onRowDblClicked(e) {
    this.publishAddSearchItem();
  }

  private publishAddSearchItem() {
    this.searchFacade.selectedSearchResults$
      .pipe(withLatestFrom(this.searchProviderFacade.selectedSearchProvider$), take(1))
      .subscribe(([selectedResults, selectedProvider]) => {
        this.eventPublisherService.publishEvent(ContentSearchEventKeys.actions.addSearchItems, {
          providerKey: selectedProvider.key,
          data: selectedResults,
          filterKey: this.filterKey,
        });
      });
  }

  onDragEnd(e: IOutputData) {
    this.currentSliderWidth = e.sizes[0].toString();
    localStorage.setItem(this.localStorageName, this.currentSliderWidth);
  }
}
