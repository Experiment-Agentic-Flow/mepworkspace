import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import {
  FilterOptions,
  QuantityTakeoffFacade,
  QuantityTakeoffManagerFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { take } from 'rxjs/operators';
import { QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-takeoff-manager-overview',
  templateUrl: './takeoff-manager-overview.component.html',
  styleUrls: ['./takeoff-manager-overview.component.scss'],
})
export class TakeoffManagerOverviewComponent implements OnInit {
  filter: FilterOptions;
  isAddTakeoffItemSliderOpened = false;
  private unsubscribe = new Subject();
  @Output() on3DViewerToggleChange: EventEmitter<boolean> = new EventEmitter();
  @Output() takeoffIdToSelect: EventEmitter<string> = new EventEmitter();

  constructor(
    private quantityTakeoffFacade: QuantityTakeoffFacade,
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade
  ) {
    this.quantityTakeoffManagerFacade.resetIsTakeoffManagerLoaded();
  }

  ngOnInit(): void {}

  ngOnDestroy() {
    this.unsubscribe.next();
  }

  onAddTakeoffButtonClick() {
    this.quantityTakeoffFacade.onAddQuantityTakeoffButtonClick();
    this.quantityTakeoffPanelState();
  }

  onTakeoffPanelAddTakeoff() {
    this.quantityTakeoffFacade.commitQuantityTakeoff();
    this.quantityTakeoffFacade.quantityTakeoffItem$.pipe(take(1)).subscribe((newTakeoffItem) => {
      this.quantityTakeoffPanelState();
    });
  }

  onTakeoffPanelClose() {
    this.quantityTakeoffPanelState();
  }

  quantityTakeoffPanelState() {
    this.quantityTakeoffFacade.quantityTakeoffPanelOpened$.pipe(take(1)).subscribe((isPanelOpen: boolean) => {
      this.isAddTakeoffItemSliderOpened = isPanelOpen;
    });
  }
  on3DViewToggleClick(event: boolean) {
    this.on3DViewerToggleChange.emit(event);
  }

  selectedTakeoffIdFromGrid(id: string){
    this.takeoffIdToSelect.emit(id);
  }
}
