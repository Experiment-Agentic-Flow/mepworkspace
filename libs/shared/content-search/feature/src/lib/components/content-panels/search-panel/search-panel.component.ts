import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, Input } from '@angular/core';
import { ContentPanelBase } from '../content-panel-base.component';
import { map, takeUntil, withLatestFrom } from 'rxjs/operators';
import { ContentPanelComponentKey } from '../content-panel-component-keys';
import { SearchProviderFacade, SearchFacade, ResultFilterFacade } from '@hcworkspace/shared/content-search/data-access';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { ISearchPanelComponent } from '@hcworkspace/shared/content-search/ui';
import { Subject } from 'rxjs';
import { SearchOptions } from './search-panel.options';
@Component({
  selector: 'mep-content-search-search-panel',
  templateUrl: './search-panel.component.html',
  styleUrls: ['./search-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchPanelComponent extends ContentPanelBase<ISearchPanelComponent> implements OnInit, OnDestroy {
  @Input() options: SearchOptions = new SearchOptions();
  private readonly unsubscribe = new Subject<void>();

  constructor(
    private searchProviderFacade: SearchProviderFacade,
    private searchFacade: SearchFacade,
    private resultFilterFacade: ResultFilterFacade,
    componentCreatorService: ComponentCreatorService
  ) {
    super(componentCreatorService);
  }

  get contentComponentKey(): ContentPanelComponentKey {
    return ContentPanelComponentKey.searchBar;
  }

  ngOnInit() {
    this.searchProviderFacade.selectedSearchProvider$
      .pipe(
        takeUntil(this.unsubscribe),
        map((provider) => provider.id)
      )
      .subscribe((providerId) => {
        this.loadComponent(providerId);
      });
  }

  bindComponentInputs(component: ISearchPanelComponent) {
    this.searchFacade.searchTerm$.pipe(takeUntil(this.unsubscribe)).subscribe((searchTerm) => {
      component.searchText = searchTerm;
      component.isResultFilteringEnabled = !!searchTerm;
    });

    this.searchProviderFacade.searchProviders$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((providers) => (component.searchProviders = providers));

    this.searchProviderFacade.selectedSearchProvider$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((selectedProvider) => (component.selectedSearchProviderId = selectedProvider.id));

    this.searchFacade.searchResults$
      .pipe(
        withLatestFrom(this.searchProviderFacade.selectedSearchProvider$),
        map(([results, selectedProvider]) => {
          return results.length > 0 && selectedProvider.searchAdapter.resultsFilteringSupported;
        }),
        takeUntil(this.unsubscribe)
      )
      .subscribe((showFilterIcon) => (component.isFilterIconVisible = showFilterIcon));

    this.resultFilterFacade.isPanelOpen$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((isPanelOpen) => (component.isResultFilteringActive = isPanelOpen));

    this.resultFilterFacade.selectedFilterCategories$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(
        (selectedFilterCategories) => (component.isResultFilterApplied = selectedFilterCategories?.length > 0)
      );
  }

  bindComponentOutputs(component: ISearchPanelComponent) {
    component.searchTermChange.pipe(map((searchTerm) => searchTerm.trim())).subscribe((searchTerm) => {
      this.searchFacade.updateSearchTerm(searchTerm);
    });

    component.clearSearch.subscribe(() => {
      this.searchFacade.updateSearchTerm('');
    });

    component.searchProviderChanged.subscribe((selectedSearchProviderId) => {
      this.searchProviderFacade.selectSearchProvider(selectedSearchProviderId);
    });

    component.resultFilterClicked.subscribe(() => {
      this.resultFilterFacade.openResultFilterPanel();
    });
  }

  componentBeforeInit() {
    if (this.options.searchTerm) {
      this.searchFacade.updateSearchTerm(this.options.searchTerm);
    }
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }
}
