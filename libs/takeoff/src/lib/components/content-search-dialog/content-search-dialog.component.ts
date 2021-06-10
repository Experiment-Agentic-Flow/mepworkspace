import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { CreateCustomItemService, StateService } from '@hcworkspace/hcui/old-takeoff/data-access';
import { take } from 'rxjs/operators';

@Component({
  selector: 'mep-content-search-dialog',
  templateUrl: './content-search-dialog.component.html',
  styleUrls: ['./content-search-dialog.component.scss']
})
export class ContentSearchDialogComponent implements OnDestroy {
  @Input() visible = false;
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() createNewItemClick = new EventEmitter();
  alive = true;

  constructor(
    private contentSearchService: ContentSearchService,
    private stateService: StateService,
    private customItemService: CreateCustomItemService,
    private translocoService: TranslocoService
  ) {}

  ngOnDestroy() {
    this.alive = false;
  }

  dialogInitialized = () => {
    const options = this.contentSearchService.options;
    options.actions.addSearchItem.text = this.translocoService.translateObject('takeoff.addTakeoffButton');
    options.actions.createNewItem.isVisible = true;

    this.stateService.contentProviders$.pipe(take(1)).subscribe(providers => {
      this.contentSearchService.addSearchProviders(providers.map(p => p.contentSearchConfig));
    });

    this.contentSearchService.events.searchItemAdded$.subscribe(addEventArgs => {
      this.customItemService.createCustomItemFromCatalog(addEventArgs.data.id, addEventArgs.providerKey);
      this.closeDialog();
    });
    this.contentSearchService.events.createNewItem$.subscribe(() => {
      this.createNewItemClick.emit();
      this.closeDialog();
    });
  };

  closeDialog() {
    this.visible = false;
    this.visibleChange.emit(this.visible);
  }
}
