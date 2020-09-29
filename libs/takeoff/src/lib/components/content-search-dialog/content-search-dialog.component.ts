import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { CreateCustomItemService, StateService } from '@hcworkspace/hcui/takeoff/data-access';
import { TopazSearchService } from '@hcworkspace/shared/content-providers/topaz/data-access';

@Component({
  selector: 'mep-content-search-dialog',
  templateUrl: './content-search-dialog.component.html',
  styleUrls: ['./content-search-dialog.component.scss']
})
export class ContentSearchDialogComponent implements OnInit {
  @Input() visible = false;
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() createNewItemClick = new EventEmitter();

  constructor(
    private contentSearchService: ContentSearchService,
    private stateService: StateService,
    private customItemService: CreateCustomItemService,
    private translocoService: TranslocoService,
    private topazSearchService: TopazSearchService
  ) {}

  ngOnInit(){
    // Pre-load topaz product lines for use during searches
    this.topazSearchService.productLines$.subscribe();
  }

  dialogInitialized = () => {
    const options = this.contentSearchService.options;
    options.actions.addSearchItem.text = this.translocoService.translateObject('takeoff.takeoffItem');
    options.actions.createNewItem.isVisible = true;

    this.stateService.contentProvider$.subscribe(provider => {
      this.contentSearchService.addContentProvider(provider);
    });

    this.contentSearchService.events.searchItemAdded$.subscribe(addedItem => {
      this.customItemService.createCustomItemFromCatalog(addedItem.id);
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
