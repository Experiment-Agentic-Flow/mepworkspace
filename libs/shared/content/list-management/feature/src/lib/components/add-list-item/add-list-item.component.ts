import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AddListItemFacade } from '@hcworkspace/shared/content/list-management/data-access';
import { ListItemOptions } from '@hcworkspace/shared/content/list-management/model';
import { ContentSearchOptions, ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { featureScopeName } from '../../transloco.scope';
import { TranslocoService } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

@Component({
  selector: 'mep-add-list-item',
  templateUrl: './add-list-item.component.html',
  styleUrls: ['./add-list-item.component.scss'],
  providers: [AddListItemFacade],
})
export class AddListItemComponent implements OnChanges{
  @Output() itemAdded = new EventEmitter<void>();
  @Output() isOpenChange = new EventEmitter<boolean>();
  @Input() isOpen = false;
  @Input() searchConfigs: ContentSearchProviderConfig[];

  contentSearchOptions = new ContentSearchOptions();

  constructor(
    private addListItemFacade: AddListItemFacade,
    private translocoService: TranslocoService,
    private toastService: MepToastService
  ) {
    this.addListItemFacade.addItemSuccess$
      .pipe(takeUntilDestroyed())
      .subscribe(() =>
        this.toastService.success(this.translocoService.translate(`${featureScopeName}.addListItem.addItemSuccess`))
      );
    this.addListItemFacade.addItemFailure$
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
      this.addListItemFacade.itemSelectedToAdd(e.providerKey, e.data[0].id)
    );
  }

  private notifyOpenChanged(isOpen: boolean) {
    this.isOpen = isOpen;
    this.isOpenChange.emit(this.isOpen);
  }
}
