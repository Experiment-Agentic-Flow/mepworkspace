import { Component, Input, OnInit } from '@angular/core';
import { AddListItemFacade, ScopeService } from '@hcworkspace/shared/content/list-management/data-access';
import { ContentListOptions } from '@hcworkspace/shared/content/list-management/model';
import { error } from 'jquery';

@Component({
  selector: 'mep-content-list-container',
  templateUrl: './content-list-container.component.html',
  styleUrls: ['./content-list-container.component.scss'],
})
export class ContentListContainerComponent implements OnInit {
  @Input() options: ContentListOptions;
  isAddListItemOpened = false;

  constructor(private scopeService: ScopeService) {
  }

  ngOnInit() {
    if(!this.options) {
      throw error('content list options have not been provided');
    }
    this.scopeService.setScope(this.options.scope);
  }

  onAddListItemClicked() {
    this.isAddListItemOpened = true;
  }
}