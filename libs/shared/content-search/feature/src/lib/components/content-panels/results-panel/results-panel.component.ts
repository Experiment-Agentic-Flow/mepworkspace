import { Component, ViewChild, AfterViewInit, OnInit, OnDestroy } from '@angular/core';
import { Observable, of } from 'rxjs';
import { ContentPanelBase } from '../content-panel-base.component';
import { SearchResultsViewModel } from 'libs/shared/content-providers/src/lib/models/search-view.model';
import { ResultsGridComponent, GridColumn, ISearchResultsPanelComponent } from '@hcworkspace/shared/content-search/ui';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { ContentPanelComponentKey } from '../content-panel-component-keys';
import { ContentSearchFacade, ContentProviderFacade } from '@hcworkspace/shared/content-search/data-access';
import { takeWhile, map } from 'rxjs/operators';
import { ComponentRegistrationService } from '../../../services/component-registration.service';

@Component({
  selector: 'mep-content-search-results-panel',
  templateUrl: './results-panel.component.html',
  styleUrls: ['./results-panel.component.scss']
})
export class ResultsPanelComponent extends ContentPanelBase<ISearchResultsPanelComponent> implements OnInit, OnDestroy {
  private isAlive = true;

  constructor(
    private contentProviderFacade: ContentProviderFacade,
    private contentSearchFacade: ContentSearchFacade,
    componentCreatorService: ComponentCreatorService) {
    super(componentCreatorService);
  }

  get contentComponentKey(): ContentPanelComponentKey {
    return ContentPanelComponentKey.searchResults;
  }

  ngOnInit() {
    this.contentProviderFacade.selectedContentProvider$.pipe(
      takeWhile(() => this.isAlive),
      map(provider => provider.id),
    )
      .subscribe(providerId => {
        this.loadComponent(providerId);
      });
  }

  ngOnDestroy() {
    this.isAlive = false;
  }

  bindComponentInputs(component: ISearchResultsPanelComponent) {
    component.searchResults$ = this.contentSearchFacade.searchResults$;
  }

  bindComponentOutputs(component: ISearchResultsPanelComponent) {
  }
}
