import { Component } from '@angular/core';
import { TakeoffFacade } from '@hcworkspace/viconext/qty-takeoff/data-access';
import { Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { TakeoffItem } from '@hcworkspace/viconext/qty-takeoff/model';
import mockTakeoffItems from '../../assets/mock-data/takeoff-items.json';
import { TakeoffItemDetailsFacade } from '@hcworkspace/viconext/qty-takeoff/data-access';

@Component({
  selector: 'mep-takeoff-manager-overview',
  templateUrl: './takeoff-manager-overview.component.html',
  styleUrls: ['./takeoff-manager-overview.component.scss'],
})
export class TakeoffManagerOverviewComponent {

  newlyAddedTakeoffItem: TakeoffItem;
  takeoffItems: TakeoffItem[];
  isAddTakeoffItemSliderOpened = false;
  private unsubscribe$ = new Subject();

  constructor(private takeoffFacade: TakeoffFacade,  private takeoffItemDetailsFacade: TakeoffItemDetailsFacade) { }

  ngOnInit(): void {
    this.takeoffItems = mockTakeoffItems;
    this.takeoffItemDetailsFacade.updatedTakeoffItemDescription$.pipe(takeUntil(this.unsubscribe$)).subscribe((newTakeoffItemDesc) => {
      if(newTakeoffItemDesc){
        let itemWithDesc = this.takeoffItems.find(item => item.itemDescription.toLowerCase() === newTakeoffItemDesc.toLowerCase());
        this.takeoffItemDetailsFacade.setIsLineItemDescriptionUniqueError(itemWithDesc? true: false);
      }
    });
  }

  onAddTakeoffButtonClicked() {
    this.isAddTakeoffItemSliderOpened = true;
    this.takeoffFacade.onAddTakeoffButtonClick();
  }

  onTakeoffPanelAddTakeoff() {
    this.takeoffFacade.commitTakeoff();
    this.takeoffFacade.takeoffItem$.pipe(take(1)).subscribe((newTakeoffItem) => {
      this.newlyAddedTakeoffItem = newTakeoffItem;
      this.takeoffItems.push(this.newlyAddedTakeoffItem);
      this.takeoffFacade.commitSuccess();
    });
  }
}
