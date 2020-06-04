import { Component, OnInit, OnDestroy } from '@angular/core';
import { ContentPanelBase } from '../content-panel-base.component';
import { takeWhile, map } from 'rxjs/operators';
import { ContentPanelComponentKey } from '../content-panel-component-keys';
import { ContentProviderFacade, ContentSearchFacade } from '@hcworkspace/shared/content-search/data-access';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { ContentSearchBarComponent } from '@hcworkspace/shared/content-search/ui';

@Component({
  selector: 'mep-content-search-search-panel',
  templateUrl: './search-panel.component.html',
  styleUrls: ['./search-panel.component.scss']
})
export class SearchPanelComponent extends ContentPanelBase<ContentSearchBarComponent> implements OnInit, OnDestroy {
  private isAlive = true;
  
  constructor(
    private contentProviderFacade: ContentProviderFacade, 
    private contentSearchFacade: ContentSearchFacade,
    componentCreatorService: ComponentCreatorService) {
    super(componentCreatorService);
  }

  get contentComponentKey(): ContentPanelComponentKey  {
    return ContentPanelComponentKey.searchBar;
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

  bindComponentInputs(component: ContentSearchBarComponent) {
    
  }

  bindComponentOutputs(component: ContentSearchBarComponent) {
    component.searchTermChange.pipe(
      takeWhile(() => this.isAlive)
    )
      .subscribe(searchTerm => this.contentSearchFacade.updateSearchTerm(searchTerm));
  }

  ngOnDestroy() {
    this.isAlive = false;
  }
}
