import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { ContentPanelBase } from '../content-panel-base.component';
import { takeWhile, map, filter } from 'rxjs/operators';
import { ContentPanelComponentKey } from '../content-panel-component-keys';
import { ContentProviderFacade, ContentSearchFacade } from '@hcworkspace/shared/content-search/data-access';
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
    private contentProviderFacade: ContentProviderFacade,
    private contentSearchFacade: ContentSearchFacade,
    componentCreatorService: ComponentCreatorService
  ) {
    super(componentCreatorService);
  }

  get contentComponentKey(): ContentPanelComponentKey {
    return ContentPanelComponentKey.searchBar;
  }

  ngOnInit() {
    this.contentProviderFacade.selectedContentProvider$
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

    this.contentProviderFacade.contentProviders$
        .pipe(takeWhile(() => this.isAlive))
        .subscribe(providers => component.contentProviders = providers);

    this.contentProviderFacade.selectedContentProvider$
        .pipe(takeWhile(() => this.isAlive))
        .subscribe(selectedProvider => component.selectedContentProviderId = selectedProvider.id)
  }

  bindComponentOutputs(component: ISearchPanelComponent) {
    component.searchTermChange.pipe(
      takeWhile(() => this.isAlive),
      map(searchTerm => searchTerm.trim()),
      filter(searchTerm => !!searchTerm)
    )
      .subscribe(searchTerm => {
        this.contentSearchFacade.updateSearchTerm(searchTerm)
      });

    component.clearSearch.pipe(
      takeWhile(() => this.isAlive)
    )
      .subscribe(() => {
        this.contentSearchFacade.cancelSearch()
      });

    component.contentSourceChanged.pipe(
      takeWhile(_ => this.isAlive)
    )
      .subscribe(selectedContentProviderId => {
        this.contentSearchFacade.cancelSearch();
        this.contentProviderFacade.selectContentProvider(selectedContentProviderId);
      });
  }

  ngOnDestroy() {
    this.isAlive = false;
  }
}
