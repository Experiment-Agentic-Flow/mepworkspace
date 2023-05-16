import { Component } from '@angular/core';
import { QuantityTakeoffFacade } from '@hcworkspace/viconext/qty-takeoff/data-access';
import { Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { QuantityTakeoffItem } from '@hcworkspace/viconext/qty-takeoff/model';
import mockTakeoffItems from '../../assets/mock-data/takeoff-items.json';
import { QuantityTakeoffItemDetailsFacade } from '@hcworkspace/viconext/qty-takeoff/data-access';

@Component({
  selector: 'mep-takeoff-manager-overview',
  templateUrl: './takeoff-manager-overview.component.html',
  styleUrls: ['./takeoff-manager-overview.component.scss'],
})
export class TakeoffManagerOverviewComponent {

  newlyAddedTakeoffItem: QuantityTakeoffItem;
  takeoffItems: QuantityTakeoffItem[];
  isAddTakeoffItemSliderOpened = false;
  private unsubscribe$ = new Subject();

  constructor(private quantityTakeoffFacade: QuantityTakeoffFacade,  private quantityTakeoffItemDetailsFacade: QuantityTakeoffItemDetailsFacade) { }

  ngOnInit(): void {
    this.takeoffItems = mockTakeoffItems;
    this.quantityTakeoffItemDetailsFacade.updatedTakeoffItemDescription$.pipe(takeUntil(this.unsubscribe$)).subscribe((newTakeoffItemDesc) => {
      if(newTakeoffItemDesc){
        let itemWithDesc = this.takeoffItems.find(item => item.itemDescription.toLowerCase() === newTakeoffItemDesc.toLowerCase());
        this.quantityTakeoffItemDetailsFacade.setIsItemDescriptionUniqueError(itemWithDesc? true: false);
      }
    });
  }

  onAddTakeoffButtonClicked() {
    this.isAddTakeoffItemSliderOpened = true;
    this.quantityTakeoffFacade.onAddQuantityTakeoffButtonClick();
  }

  onTakeoffPanelAddTakeoff() {
    this.quantityTakeoffFacade.commitQuantityTakeoff();
    this.quantityTakeoffFacade.quantityTakeoffItem$.pipe(take(1)).subscribe((newTakeoffItem) => {
      this.newlyAddedTakeoffItem = newTakeoffItem;
      this.takeoffItems.push(this.newlyAddedTakeoffItem);
      this.quantityTakeoffFacade.commitSuccess();
    });
  }

  onTakeoffPanelClose(){
    this.isAddTakeoffItemSliderOpened = false;
  }
}
