import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { CreateCustomItemService, StateService } from '@hcworkspace/hcui/takeoff/data-access';
import { TopazSearchService } from '@hcworkspace/shared/content-providers/topaz/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { filter, take } from 'rxjs/operators';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-content-search-dialog',
  templateUrl: './content-search-dialog.component.html',
  styleUrls: ['./content-search-dialog.component.scss']
})
export class ContentSearchDialogComponent implements OnInit, OnDestroy {
  @Input() visible = false;
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() createNewItemClick = new EventEmitter();
  alive = true;

  constructor(
    private contentSearchService: ContentSearchService,
    private stateService: StateService,
    private customItemService: CreateCustomItemService,
    private translocoService: TranslocoService,
    private topazSearchService: TopazSearchService,
    private estimatesFacade: EstimatesFacade
  ) {}

  ngOnInit() {
    // Pre-load topaz product lines for use during searches
    this.estimatesFacade.selectedEstimates$
      .pipe(
        take(1),
        filter(estimate => {
          return (
            (estimate.region === Discriminator.US || estimate.region === Discriminator.CA) &&
            estimate.industry === DiscriminatorIndustry.Electrical
          );
        })
      )
      .subscribe(() => this.topazSearchService.fetchProductLines());
  }

  ngOnDestroy() {
    this.alive = false;
  }

  dialogInitialized = () => {
    const options = this.contentSearchService.options;
    options.actions.addSearchItem.text = this.translocoService.translateObject('takeoff.takeoffItem');
    options.actions.createNewItem.isVisible = true;

    this.stateService.contentProviders$.pipe(take(1)).subscribe(providers => {
      this.contentSearchService.addContentProviders(providers);
    });

    this.contentSearchService.events.searchItemAdded$.subscribe(itemAdded => {
      this.createCustomItemFromCatalog(itemAdded.data.id, itemAdded.providerKey);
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

  createCustomItemFromCatalog(itemId: string, catalogKey: string) {
    switch (catalogKey) {
      case 'building-data':
        this.customItemService.createBuildingDataItem(itemId);
        break;
      case 'item-library':
        this.customItemService.createItemLibraryItem(itemId);
        break;
      case 'luckins-uk':
        this.customItemService.createLuckinsItem(itemId, true);
        break;
      case 'luckins-igh':
        this.customItemService.createLuckinsItem(itemId, false);
        break;
      case 'topaz-electrical-us':
      case 'topaz-electrical-ca':
        this.customItemService.createTopazItem(itemId);
        break;
    }
  }
}
