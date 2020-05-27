import { CatalogService } from './catalog.service';
import { Injectable } from '@angular/core';
import { Guid } from 'guid-typescript';
import { ContentSearchProvider } from '@hcworkspace/shared/content-search/data-access';

@Injectable({ providedIn: 'root' })
export class ContentSearchService {
  defaultSelected = false;
  
  constructor(private catalogService: CatalogService) { }

  addContent(contentName: string, contentSearchProvider: ContentSearchProvider): void {

    const contentCatalog = {
      id: Guid.create().toString(),
      description: contentName,
      contentSearchProvider: contentSearchProvider,
    };
    this.catalogService.addContentCatalog(contentCatalog);

    // First content added is selected by default.
    if (!this.defaultSelected) {
      this.catalogService.selectContentCatalog(contentCatalog.id);
      this.defaultSelected = true;
    }
  }
}
