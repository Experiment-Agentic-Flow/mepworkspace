import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { Observable } from 'rxjs';
import { takeWhile, map, filter, withLatestFrom, tap } from 'rxjs/operators';
import { ContentPanelBase } from '../content-panel-base.component';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { ContentPanelComponentKey } from '../content-panel-component-keys';
import { ContentSearchFacade, ContentProviderFacade } from '@hcworkspace/shared/content-search/data-access';
import { ISearchResultsPanelComponent } from '@hcworkspace/shared/content-search/ui';

@Component({
  selector: 'mep-content-search-results-panel',
  templateUrl: './results-panel.component.html',
  styleUrls: ['./results-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ResultsPanelComponent extends ContentPanelBase<ISearchResultsPanelComponent> implements OnInit, OnDestroy {
  private isAlive = true;
  isSearching$: Observable<boolean>;

  constructor(
    private contentProviderFacade: ContentProviderFacade,
    private contentSearchFacade: ContentSearchFacade,
    componentCreatorService: ComponentCreatorService,
  ) {
    super(componentCreatorService);
  }

  get contentComponentKey(): ContentPanelComponentKey {
    return ContentPanelComponentKey.searchResults;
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

    this.isSearching$ = this.contentSearchFacade.isSearching$;
  }

  ngOnDestroy() {
    this.isAlive = false;
  }

  bindComponentInputs = (component: ISearchResultsPanelComponent) => {
    this.contentSearchFacade.searchResults$.pipe(
      takeWhile(() => this.isAlive),
    )
      .subscribe(searchResults => {
        component.searchResults = searchResults;
      })

    this.contentProviderFacade.selectedContentProvider$.pipe(
      takeWhile(() => this.isAlive),
    ).subscribe(provider => {
      component.pageSize = provider.searchProvider.pageSize;
    });
  }

  bindComponentOutputs(component: ISearchResultsPanelComponent) {
    component.pageChanged.pipe(
      takeWhile(() => this.isAlive),
      withLatestFrom(this.contentProviderFacade.selectedContentProvider$),
      filter(([_, provider]) => provider.searchProvider.paginationMode === 'server'),
      map(([pageParams, _]) => pageParams)
    )
      .subscribe(pageParams => this.contentSearchFacade.gotoPage(pageParams.pageNumber, pageParams.pageSize));


    component.selectionChanged.pipe(
      takeWhile(() => this.isAlive),
    )
      .subscribe(selectedItemKeys => this.contentSearchFacade.searchResultsSelected(selectedItemKeys));
  }

}
