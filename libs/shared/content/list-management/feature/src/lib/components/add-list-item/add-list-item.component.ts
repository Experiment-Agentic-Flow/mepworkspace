import { Component, EventEmitter, Input, OnChanges, Output, ChangeDetectionStrategy } from '@angular/core';
import { ContentListItemFacade } from '@hcworkspace/shared/content/list-management/data-access';
import { ContentSearchOptions, ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { OperationToastService } from '../../services/operation-toast.service';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

@Component({
  selector: 'mep-add-list-item',
  templateUrl: './add-list-item.component.html',
  styleUrls: ['./add-list-item.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AddListItemComponent implements OnChanges {
  @Output() itemAdded = new EventEmitter<void>();
  @Output() isOpenChange = new EventEmitter<boolean>();
  @Input() isOpen = false;
  @Input() searchConfigs: ContentSearchProviderConfig[];

  contentSearchOptions = new ContentSearchOptions();
  isAddItemSpinnerVisible = this.contentListItemFacade.isAddItemSpinnerVisible;

  constructor(
    private contentListItemFacade: ContentListItemFacade,
    private operationToastService: OperationToastService,
    private authenticateApi: AuthenticateApi
  ) {
    this.operationToastService.toastOnOperationSuccess({
      created: { stream$: this.contentListItemFacade.itemAddedSuccess$, translationKey: 'addListItem.addItemSuccess' },
    });

    this.operationToastService.toastOnOperationFailure({
      created: { stream$: this.contentListItemFacade.itemAddedFailure$, translationKey: 'addListItem.addItemFailure' },
    });

    this.contentSearchOptions.search.rememberLastUsedProvider = true;
    this.contentSearchOptions.search.lastUsedProviderLocalStorageKey = `last-used-provider-add-list-item-${this.authenticateApi.userId()}`;
    this.contentSearchOptions.searchResults.pageSize = 50;
  }

  ngOnChanges() {
    this.contentSearchOptions.providers = this.searchConfigs;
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
      this.contentListItemFacade.itemSelectedToAdd(e.providerKey, e.data[0].id)
    );
  }

  private notifyOpenChanged(isOpen: boolean) {
    this.isOpen = isOpen;
    this.isOpenChange.emit(this.isOpen);
  }
}
