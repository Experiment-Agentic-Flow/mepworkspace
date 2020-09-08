import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { CreateCustomItemService } from '../../services/create-custom-item.service';
import { ContentProviderFactory } from './content-provider.factory';

@Component({
  selector: 'mep-content-search-dialog',
  templateUrl: './content-search-dialog.component.html',
  styleUrls: ['./content-search-dialog.component.scss']
})
export class ContentSearchDialogComponent {
  @Input() visible = false;
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() createNewItemClick = new EventEmitter();

  constructor(private contentSearchService: ContentSearchService,
    private contentProviderFactory: ContentProviderFactory,
    private customItemService: CreateCustomItemService,
    private translocoService: TranslocoService,
  ) { }

  dialogInitialized = () => {
    const options = this.contentSearchService.options;
    options.actions.addSearchItem.text = this.translocoService.translateObject('takeoff.takeoffItem');
    options.actions.createNewItem.isVisible = true;

    this.contentProviderFactory.getContentProvider()
      .subscribe(provider => {
        this.contentSearchService.addContentProvider(provider);
      });

    this.contentSearchService.events.searchItemAdded$
      .subscribe(addedItem => {
        this.customItemService.createCustomItemFromCatalog(addedItem.id);
        this.closeDialog();
      });
    this.contentSearchService.events.createNewItem$
      .subscribe(() => {
        this.createNewItemClick.emit();
        this.closeDialog()
      });
  }

  closeDialog() {
    this.visible = false;
    this.visibleChange.emit(this.visible);
  }
}
