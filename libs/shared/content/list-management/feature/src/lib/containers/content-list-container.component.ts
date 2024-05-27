import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ScopeService } from '@hcworkspace/shared/content/list-management/data-access';
import { ContentListOptions } from '@hcworkspace/shared/content/list-management/model';

@Component({
  selector: 'mep-content-list-container',
  templateUrl: './content-list-container.component.html',
  styleUrls: ['./content-list-container.component.scss'],
})
export class ContentListContainerComponent implements OnInit {
  @Input() options: ContentListOptions;
  @Output() importItemsClicked: EventEmitter<void> = new EventEmitter();
  isAddListItemOpened = false;
  isEditingItem = false;
  constructor(private scopeService: ScopeService) {}

  ngOnInit() {
    if (!this.options) {
      throw new Error('Content list options have not been provided');
    }
    
    if (!this.options.listItemOptions.columnOptions?.length)
      throw new Error("Specified content list item options is missing property 'columnOptions'");

    this.scopeService.setScope(this.options.scope);
  }

  onAddListItemClicked() {
    this.isAddListItemOpened = true;
  }

  onItemEditingChanged(isEditingItem: boolean) {
    this.isEditingItem = isEditingItem;
  }

  onImportItemsClicked() {
    this.importItemsClicked.emit();
  }
}
