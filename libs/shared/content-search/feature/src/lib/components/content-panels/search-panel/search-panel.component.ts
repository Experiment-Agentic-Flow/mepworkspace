import { Component, OnInit, ComponentFactoryResolver, ViewChild } from '@angular/core';
import { ComponentRegistrationService } from '../../../services/component-registration.service';
import { ContentPanelBase } from '../content-panel-base.component';
import { takeWhile, map, take } from 'rxjs/operators';
import { ContentHostDirective } from '../content-host.directive';
import { ContentPanelComponentKey } from '../content-panel-component-keys';
import { ContentSearchBarComponent } from '@hcworkspace/shared/content-search/ui';
import { ContentProviderFacade, ContentSearchFacade } from '@hcworkspace/shared/content-search/data-access';

@Component({
  selector: 'mep-content-search-search-panel',
  templateUrl: './search-panel.component.html',
  styleUrls: ['./search-panel.component.scss']
})
export class SearchPanelComponent extends ContentPanelBase<ContentSearchBarComponent> {

  constructor(componentFactoryResolver: ComponentFactoryResolver,
    contentProvider: ContentProviderFacade,
    componentRegistrationService: ComponentRegistrationService,
    private contentSearchFacade: ContentSearchFacade) {
    super(componentFactoryResolver, componentRegistrationService, contentProvider);
  }

  get contentComponentKey(): ContentPanelComponentKey {
    return ContentPanelComponentKey.searchBar;
  }

  bindComponentInputs = (component: ContentSearchBarComponent) => {
  }

  bindComponentOutputs(component: ContentSearchBarComponent) {
    component.searchTermChange.pipe(
      takeWhile(() => this.isAlive)
    )
      .subscribe(searchTerm => this.contentSearchFacade.updateSearchTerm(searchTerm));
  }
}
