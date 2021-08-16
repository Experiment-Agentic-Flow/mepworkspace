import { Component, EventEmitter, Input, isDevMode, OnInit, Output } from '@angular/core';
import { Observable } from 'rxjs';
import { map, withLatestFrom, takeWhile } from 'rxjs/operators';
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

  showFilterPanel$: Observable<boolean>;
  showBreadcrumb$: Observable<boolean>;  
  showSearchPanel$: Observable<boolean>;

  constructor(
    private contentSearchService: ContentSearchService,    
    private eventPublisherService: EventPublisherService,
    scopeService: ScopeService,
    searchEffects: SearchEffects,
    filterEffects: SearchFilterEffects,
    searchFilterFacade: SearchFilterFacade,
    searchProviderFacade: SearchProviderFacade,
  ) {
    if(isDevMode()) console.log("DEBUG: content search create start");
    scopeService.addFeatureScope([searchEffects, filterEffects]);

    this.showSearchPanel$ = searchProviderFacade.selectedSearchProvider$.pipe(
      map((provider) => provider.searchAdapter.keywordSearchSupported)
    );

    this.showFilterPanel$ = searchProviderFacade.selectedSearchProvider$.pipe(
      map((provider) => provider.searchAdapter.filterCategoriesSupported)
    );

    this.showBreadcrumb$ = searchFilterFacade.selectedFilterCategories$.pipe(
      withLatestFrom(this.showFilterPanel$),
      map(([selectedFilters, showFilterPanel]) => selectedFilters?.length > 0 && showFilterPanel && this.options.breadcrumbsEnabled)
    );

    if(isDevMode()) console.log("DEBUG: content search create finish");
  }

  ngOnInit() {
    if(isDevMode()) console.log("DEBUG: content search init");
    this.contentSearchService.addSearchProviders(this.options.providers, this.options.selectedProviderKey);
  }

  ngAfterViewInit() {
    this.options.api = this.contentSearchService;
    this.searchReady.emit(this.options);
  }

  onActionClicked = (e: { actionKey: string; args: any }) => {
    this.eventPublisherService.publishEvent(e.actionKey, e.args);
  };
}
