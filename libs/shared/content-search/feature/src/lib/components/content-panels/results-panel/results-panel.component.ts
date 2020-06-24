import { Component, OnInit, OnDestroy } from '@angular/core';
import { ContentPanelBase } from '../content-panel-base.component';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { ContentPanelComponentKey } from '../content-panel-component-keys';
import { ContentSearchFacade, ContentProviderFacade } from '@hcworkspace/shared/content-search/data-access';
import { takeWhile, map } from 'rxjs/operators';
import { ISearchResultsPanelComponent } from 'libs/shared/content-search/ui/src/lib/interfaces/results-panel-component';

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
    this.contentSearchFacade.searchResults$.pipe(
      takeWhile(() => this.isAlive)
    )
      .subscribe(results => component.searchResults = results);
  }

  bindComponentOutputs(component: ISearchResultsPanelComponent) {
  }
}
