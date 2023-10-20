import { Component, Input, OnInit } from '@angular/core';
import { ContentSearchOptions, ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';

@Component({
  selector: 'mep-content-list-container',
  templateUrl: './content-list-container.component.html',
  styleUrls: ['./content-list-container.component.scss'],
})
export class ContentListContainerComponent implements OnInit{
  @Input() categories: string[];
  @Input() contentSearchProviderConfigs: ContentSearchProviderConfig[];

  contentSearchOptions = new ContentSearchOptions();
  isAddListItemOpened = false;

  ngOnInit(): void {
    this.contentSearchOptions.providers = this.contentSearchProviderConfigs;
  }

  onOpenAddListItem() {
    this.isAddListItemOpened = true;
  }

  onCloseAddListItem() {
    this.isAddListItemOpened = false;
  }
  
}
