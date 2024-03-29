import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ContentListItemFacade } from '@hcworkspace/shared/content/list-management/data-access';
import { ContentSearchOptions, ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { featureScopeName } from '../../transloco.scope';
import { TranslocoService } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

@Component({
  selector: 'mep-add-list-item',
  templateUrl: './add-list-item.component.html',
  styleUrls: ['./add-list-item.component.scss'],
  providers: [ContentListItemFacade],
})
export class AddListItemComponent implements OnChanges {
  @Output() itemAdded = new EventEmitter<void>();
  @Output() isOpenChange = new EventEmitter<boolean>();
  @Input() isOpen = false;
  @Input() searchConfigs: ContentSearchProviderConfig[];

  contentSearchOptions = new ContentSearchOptions();
  isAddItemSpinnerVisible$ = this.contentListItemFacade.isAddItemSpinnerVisible$;

  constructor(
    private contentListItemFacade: ContentListItemFacade,
    private translocoService: TranslocoService,
    private toastService: MepToastService
  ) {
    this.contentListItemFacade.addItemSuccess$
      .pipe(takeUntilDestroyed())
      .subscribe(() =>
        this.toastService.success(this.translocoService.translate(`${featureScopeName}.addListItem.addItemSuccess`))
      );
    this.contentListItemFacade.addItemFailure$
      .pipe(takeUntilDestroyed())
      .subscribe(() =>
        this.toastService.error(this.translocoService.translate(`${featureScopeName}.addListItem.addItemFailure`))
      );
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
