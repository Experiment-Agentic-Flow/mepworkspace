import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'takeoff-bottom-panel',
  templateUrl: './takeoff-bottom-panel.component.html',
  styleUrls: ['./takeoff-bottom-panel.component.scss']
})
export class TakeoffBottomPanelComponent implements OnInit {

  alive: boolean = true;
  visible: boolean;

  constructor(private contentSearchService: ContentSearchService,
    private stateService: StateService,
    private translocoService: TranslocoService,
  ) { }

  @Input() activePanel = "search";
  @Input() customItemsDataSource;
  @Input() deselectCustomItemRow;
  @Input() isPanelOpen = true;
  @Input() customItemQuantity = 0;

  @Output() public close = new EventEmitter<boolean>();

  @Output() customItemFormInitialized = new EventEmitter<string>();
  @Output() customItemFormSubmitted = new EventEmitter<string>();
  @Output() customItemSelected = new EventEmitter<boolean>();
  @Output() removeRowFromAuditTrail = new EventEmitter<any>();
  @Output() customItemChanged = new EventEmitter<{ itemDescription: string; measureType: string }>();
  @Output() customItemQuantityCleared = new EventEmitter<any>();

  customItem : { itemDescription: string; measureType: string } = {
    itemDescription: null,
    measureType: null
  };

  ngOnInit() {
    const options = this.contentSearchService.options;
    options.actions.addSearchItem.text = this.translocoService.translateObject('takeoff.addTakeoffButton');

    // Load search configuration for the content providers (this is necessary to render the search bar)
    this.stateService.contentProviders$.pipe(takeWhile(() => this.alive)).subscribe(providers => {
      providers.forEach(provider => this.contentSearchService.addSearchProvider(provider.contentSearchConfig));
    });
    this.contentSearchService.options.persistSearchState = true;
  }

  closePanel() {
    this.isPanelOpen = false;
    this.close.emit(true);
  }

  onRemoveRow(estimateLineItem){
    this.removeRowFromAuditTrail.emit(estimateLineItem);
  }

  ngOnDestroy() {
    this.alive = false;
  }

  public handleCustomItemQuantityCleared(){
    this.customItemQuantityCleared.emit(this.customItem);
  }

  public handleCustomItemDescriptionChanged(value: string){
    //put the description into the existing object and emit that object
    this.customItem.itemDescription = value;
    this.emitCustomItemChanged();
  }

  public handleCustomItemMeasureTypeChanged(value: any){
    //put the measure type into the existing object and emit that object
    this.customItem.measureType = value;
    this.emitCustomItemChanged();
  }

  emitCustomItemChanged(){
    //Emit only when both description and measure type are present
    if (this.customItem.itemDescription && this.customItem.measureType) {
      this.customItemChanged.emit(this.customItem);
    }

  }

  public handleCustomItemFormInitialized(newCustomItemId: string){
    console.log('form initialized - 3', newCustomItemId);
    this.customItemFormInitialized.emit(newCustomItemId);
  }

  public handleCustomItemFormSubmitted($event: string){
    this.customItemFormSubmitted.emit();
  }
}
