import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import {EstimateLineItem, WbsNode, TakeoffMode } from '@hcworkspace/data-models/estimate-models';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { GraphicalTakeoffCustomItemsOverviewComponent } from '../../containers/custom-items-overview/graphical-takeoff-custom-items-overview.component';

@Component({
  selector: 'takeoff-bottom-panel',
  templateUrl: './takeoff-bottom-panel.component.html',
  styleUrls: ['./takeoff-bottom-panel.component.scss']
})
export class TakeoffBottomPanelComponent implements OnInit {
  @ViewChild(GraphicalTakeoffCustomItemsOverviewComponent) graphicalTakeoffCustomItemsOverview: GraphicalTakeoffCustomItemsOverviewComponent;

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
  @Input() forceQuantityReadonly;
  @Input() takeoffMode: TakeoffMode;

  @Input() selectedEstimateId$;
  @Input() accessToken$;
  @Input() customerWbsNodes$;
  @Input() featureWBS$;
  @Input() isEstimateItemCreated$;
  @Input() isEstimateItemError$;
  @Input() isCustomItemSubmitted$;
  @Input() isCustomItemSpinnerVisible$;
  @Input() currencySymbol$;
  @Input() isSwissRegion$;
  @Input() isEUContent$;
  @Input() estimateIndustry$;
  @Input() shouldDeselectRow;

  @Output() public close = new EventEmitter<boolean>();
  @Output() customItemFormUpdated = new EventEmitter<EstimateLineItem>();
  @Output() customItemFormSubmitted = new EventEmitter< { estimateItem: EstimateLineItem; node: WbsNode }>();
  @Output() customItemSelected = new EventEmitter<EstimateLineItem>();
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
    this.stateService.contentProviders$.pipe(take(1)).subscribe(providers => {
      this.contentSearchService.addSearchProviders(providers.map(p => p.contentSearchConfig));
    });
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
    //if (this.customItem.itemDescription && this.customItem.measureType) {
      this.customItemChanged.emit(this.customItem);
    //}

  }

  //change 'any' to anonymous type. see whats emitted
  public handleCustomItemFormSubmitted(eventObject: { estimateItem: EstimateLineItem; node: WbsNode }){
    this.customItemFormSubmitted.emit(eventObject);
  }

  public handleCustomItemFormUpdated(customItem: EstimateLineItem){
    this.customItemFormUpdated.emit(customItem);
  }

  public handleCustomItemSelected(customItem: EstimateLineItem){
    this.customItemSelected.emit(customItem);
  }
}
