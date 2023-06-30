import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { ContentSearchOptions, ContentSearchService } from '@hcworkspace/shared/content/unified-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { CreateCustomItemService, StateService } from '@hcworkspace/hcui/legacy/takeoff/data-access';
import { take } from 'rxjs/operators';

@Component({
  selector: 'mep-content-search-dialog',
  templateUrl: './content-search-dialog.component.html',
  styleUrls: ['./content-search-dialog.component.scss'],
})
export class ContentSearchDialogComponent implements OnDestroy {
  @Input() visible = false;
  @Input() searchOptions = new ContentSearchOptions();
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() createNewItemClick = new EventEmitter();
  alive = true;

  constructor(
    private stateService: StateService,
    private customItemService: CreateCustomItemService,
    private translocoService: TranslocoService
  ) {}

  ngOnDestroy() {
    this.alive = false;
  }

  dialogInitialized = () => {
    this.searchOptions.actions.addSearchItem.text = this.translocoService.translateObject('takeoff.addTakeoffButton');
    this.searchOptions.actions.createNewItem.isVisible = true;

    this.stateService.contentProviders$.pipe(take(1)).subscribe((providers) => {
      this.searchOptions.providers = providers.map((p) => p.contentSearchConfig);
    });
  };

  onContentSearchReady(options: ContentSearchOptions) {
    options.api.events.searchItemsAdded$.subscribe((addEventArgs) => {
      this.customItemService.createCustomItemFromCatalog(addEventArgs.data[0].id, addEventArgs.providerKey);
      this.closeDialog();
    });
    options.api.events.createNewItem$.subscribe(() => {
      this.createNewItemClick.emit();
      this.closeDialog();
    });
  }

  closeDialog() {
    this.visible = false;
    this.visibleChange.emit(this.visible);
  }
}
