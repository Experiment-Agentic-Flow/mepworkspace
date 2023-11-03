import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AddListItemFacade } from '@hcworkspace/shared/content/list-management/data-access';
import { AddListItemOptions } from '@hcworkspace/shared/content/list-management/model';
import { ContentSearchOptions } from '@hcworkspace/shared/content/unified-search/feature';

@Component({
  selector: 'mep-add-list-item',
  templateUrl: './add-list-item.component.html',
  styleUrls: ['./add-list-item.component.scss'],
  providers: [AddListItemFacade],
})
export class AddListItemComponent {
  @Output() itemAdded = new EventEmitter<void>();
  @Output() isOpenChange = new EventEmitter<boolean>();
  @Input() isOpen = false;
  @Input() options: AddListItemOptions;

  contentSearchOptions = new ContentSearchOptions();

  constructor(private addListItemFacade: AddListItemFacade) {}

  ngOnInit() {
    this.contentSearchOptions.providers = this.options.searchConfigs;
  }

  onSliderPanelClose() {
    this.notifyOpenChanged(false);
  }

  onClickOutsideOfSliderPanel(event: MouseEvent) {
    if (event.currentTarget === event.target) {
      this.notifyOpenChanged(false);
    }
  }

  onContentSearchReady(options: ContentSearchOptions) {
    options.api.events.searchItemsAdded$.subscribe((e) =>
      this.addListItemFacade.itemSelectedToAdd(e.providerKey, e.data[0].id)
    );
  }

  private notifyOpenChanged(isOpen: boolean) {
    this.isOpen = isOpen;
    this.isOpenChange.emit(this.isOpen);
  }
}
