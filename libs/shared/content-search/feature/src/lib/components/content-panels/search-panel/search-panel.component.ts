import { Component, OnInit, ComponentFactoryResolver, ViewChild } from '@angular/core';
import { ComponentRegistrationService } from '../../../services/component-registration.service';
import { CatalogService } from '../../../services/catalog.service';
import { ContentPanelBase } from '../content-panel-base.component';
import { ContentSearchBarComponent, ContentComponentKey } from '../../../models/content-search-component';
import { takeWhile, map } from 'rxjs/operators';
import { ContentHostDirective } from '../content-host.directive';

@Component({
  selector: 'mep-content-search-search-panel',
  templateUrl: './search-panel.component.html',
  styleUrls: ['./search-panel.component.scss']
})
export class SearchPanelComponent extends ContentPanelBase<ContentSearchBarComponent> {

  constructor(componentFactoryResolver: ComponentFactoryResolver,
    componentRegistrationService: ComponentRegistrationService,
    catalogService: CatalogService) {
    super(componentFactoryResolver, componentRegistrationService, catalogService);
  }

  get contentComponentKey(): ContentComponentKey {
    return ContentComponentKey.searchBar;
  }

  bindComponentInputs = (component: ContentSearchBarComponent) => {
  }

  bindComponentOutputs(component: ContentSearchBarComponent) {
    component.searchTermChange
      .subscribe(searchTerm => console.log(searchTerm));
  }
}
