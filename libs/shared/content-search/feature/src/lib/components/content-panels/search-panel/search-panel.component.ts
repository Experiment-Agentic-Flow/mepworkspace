import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { ContentPanelBase } from '../content-panel-base.component';
import { takeWhile, map } from 'rxjs/operators';
import { ContentPanelComponentKey } from '../content-panel-component-keys';
import { SearchProviderFacade, ContentSearchFacade } from '@hcworkspace/shared/content-search/data-access';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { ISearchPanelComponent } from '@hcworkspace/shared/content-search/ui';

@Component({
  selector: 'mep-content-search-search-panel',
  templateUrl: './search-panel.component.html',
  styleUrls: ['./search-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SearchPanelComponent extends ContentPanelBase<ISearchPanelComponent> implements OnInit, OnDestroy {
  private isAlive = true;
  constructor(
    private searchProviderFacade: SearchProviderFacade,
    private contentSearchFacade: ContentSearchFacade,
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
        takeWhile(() => this.isAlive),
        map(provider => provider.id)
      )
      .subscribe(providerId => {
        this.loadComponent(providerId);
      });
  }

  bindComponentInputs(component: ISearchPanelComponent) {
    this.contentSearchFacade.searchTerm$
      .pipe(takeWhile(() => this.isAlive))
      .subscribe(searchTerm => (component.searchText = searchTerm));

    this.searchProviderFacade.searchProviders$
      .pipe(takeWhile(() => this.isAlive))
      .subscribe(providers => component.searchProviders = providers);

    this.searchProviderFacade.selectedSearchProvider$
      .pipe(takeWhile(() => this.isAlive))
      .subscribe(selectedProvider => component.selectedSearchProviderId = selectedProvider.id)
  }

  bindComponentOutputs(component: ISearchPanelComponent) {
    component.searchTermChange.pipe(
      takeWhile(() => this.isAlive),
      map(searchTerm => searchTerm.trim())
    )
      .subscribe(searchTerm => {
        this.contentSearchFacade.updateSearchTerm(searchTerm)
      });

    component.clearSearch.pipe(
      takeWhile(() => this.isAlive)
    )
      .subscribe(() => {
        this.contentSearchFacade.updateSearchTerm("")
      });

    component.searchProviderChanged.pipe(
      takeWhile(_ => this.isAlive)
    )
      .subscribe(selectedSearchProviderId => {
        this.searchProviderFacade.selectSearchProvider(selectedSearchProviderId);
      });
  }

  ngOnDestroy() {
    this.isAlive = false;
  }
}
