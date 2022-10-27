import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Observable } from 'rxjs';
import { map, take, withLatestFrom } from 'rxjs/operators';
import { ContentSearchOptions } from '../../models/content-search-options';
import {
  ScopedStore,
  ScopeService,
  SearchEffects,
  SearchFacade,
  SearchFilterEffects,
  SearchFilterFacade,
  SearchProviderFacade,
} from '@hcworkspace/shared/content-search/data-access';
import { EventPublisherService } from '../../services/event-publisher.service';
import { ContentSearchService } from '../../services/content-search.service';
import { ContentSearchEventKeys } from '../../models/events/content-search-event-keys';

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
  ],
})
export class ContentSearchComponent implements OnInit {
  @Input() options: ContentSearchOptions = new ContentSearchOptions();
  @Output() searchReady = new EventEmitter<any>();
  @Input() scopeRegistrationDelay = 0;

  showFilterPanel$: Observable<boolean>;
  showBreadcrumb$: Observable<boolean>;
  showSearchPanel$: Observable<boolean>;
  isFeatureScopeAdded = false;

  constructor(
    private contentSearchService: ContentSearchService,
    private eventPublisherService: EventPublisherService,
    private scopeService: ScopeService,
    private searchEffects: SearchEffects,
    private filterEffects: SearchFilterEffects,
    searchFilterFacade: SearchFilterFacade,
    private searchProviderFacade: SearchProviderFacade,
    private searchFacade: SearchFacade
  ) {
    this.showSearchPanel$ = searchProviderFacade.selectedSearchProvider$.pipe(
      map((provider) => provider.searchAdapter.keywordSearchSupported)
    );

    this.showFilterPanel$ = searchProviderFacade.selectedSearchProvider$.pipe(
      map((provider) => provider.searchAdapter.filterCategoriesSupported)
    );

    this.showBreadcrumb$ = searchFilterFacade.selectedFilterCategories$.pipe(
      withLatestFrom(this.showFilterPanel$),
      map(
        ([selectedFilters, showFilterPanel]) =>
          selectedFilters?.length > 0 && showFilterPanel && this.options.breadcrumbsEnabled
      )
    );
  }

  ngOnInit() {
    // The timeout below is to defer the registration of the effects which is a fairly expensive and therefore
    // blocking synchronous action. By deferring it we can continue unblocked and render the view.
    // Possible optimizations would be to do this concurrently using a web-worker and also allow for scope
    // to be maintained. https://jira.trimble.tools/browse/HON-11344
    setTimeout(() => {
      this.scopeService.addFeatureScope([this.searchEffects, this.filterEffects]);
      this.contentSearchService.addSearchProviders(this.options.providers, this.options.selectedProviderKey);
      this.isFeatureScopeAdded = true;
    }, this.scopeRegistrationDelay);
  }

  ngAfterViewInit() {
    this.options.api = this.contentSearchService;
    this.searchReady.emit(this.options);
  }

  onAddItem(event: { providerKey: string, data: string }) {
    this.eventPublisherService.publishEvent(ContentSearchEventKeys.actions.addSearchItem, event)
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
        this.eventPublisherService.publishEvent(ContentSearchEventKeys.actions.addSearchItem, {
          providerKey: selectedProvider.key,
          data: selectedResults[0],
        });
      });
  }
}
