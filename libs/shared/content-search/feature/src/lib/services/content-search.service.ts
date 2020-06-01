import { CatalogService } from './catalog.service';
import { Injectable } from '@angular/core';
import { Guid } from 'guid-typescript';
import { ContentSearchProvider } from '@hcworkspace/shared/content-search/data-access';
import { ContentProviderOptions } from '../models/content-provider-options';
import { ComponentRegistrationService } from './component-registration.service';
import { ContentComponentKey } from '../models/content-search-component';
import { SearchBarComponent } from '../components/default-components/search-bar/search-bar.component';

@Injectable({ providedIn: 'root' })
export class ContentSearchService {
  defaultSelected = false;
  
  constructor(private catalogService: CatalogService,
    private componentRegistrationService: ComponentRegistrationService) { }

  addContent(contentName: string, contentSearchProvider: ContentSearchProvider, options: ContentProviderOptions = new ContentProviderOptions()): void {
    const contentCatalog = {
      id: Guid.create().toString(),
      description: contentName,
      contentSearchProvider: contentSearchProvider,
    };
    this.catalogService.addContentCatalog(contentCatalog);

    this.componentRegistrationService.registerComponent(
      contentCatalog.id, 
      ContentComponentKey.searchBar, 
      options.componentOverrides.searchBarComponent || SearchBarComponent
    );

    // First content added is selected by default.
    if (!this.defaultSelected) {
      this.catalogService.selectContentCatalog(contentCatalog.id);
      this.defaultSelected = true;
    }
  }
}
