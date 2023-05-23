import { Component, OnInit } from '@angular/core';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { EditComponentSearchConfigFactory } from '../../search-config/edit-component-search-config.factory';

@Component({
  selector: 'mep-search-edit-tool',
  templateUrl: './search-edit-tool.component.html',
  styleUrls: ['./search-edit-tool.component.scss'],
})
export class SearchEditToolComponent implements OnInit {
  readonly translationBaseSelector = 'contentTools';
  public contentSearchOptions = new ContentSearchOptions();

  constructor(
    private searchConfigFactory: EditComponentSearchConfigFactory
  ) {}

  ngOnInit(): void {
    this.contentSearchOptions.actions.addSearchItem.isVisible = false;
    this.contentSearchOptions.searchResults.enableMultiSelect = false;
    this.contentSearchOptions.search.hideProviderDropdown = true;
    this.searchConfigFactory.getSearchConfig().subscribe((searchConfig) => {
      this.contentSearchOptions.providers = [searchConfig];
    });
  }

}
