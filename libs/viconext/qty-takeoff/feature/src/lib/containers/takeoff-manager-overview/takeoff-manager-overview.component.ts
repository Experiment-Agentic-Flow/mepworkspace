import { Component } from '@angular/core';
import { TakeoffFacade } from '@hcworkspace/viconext/qty-takeoff/data-access';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TakeoffItem } from '@hcworkspace/viconext/qty-takeoff/model';
import mockTakeoffItems from '../../assets/mock-data/takeoff-items.json';

@Component({
  selector: 'mep-takeoff-manager-overview',
  templateUrl: './takeoff-manager-overview.component.html',
  styleUrls: ['./takeoff-manager-overview.component.scss'],
})
export class TakeoffManagerOverviewComponent {

  isAddTakeoffItemSliderOpened = false;
  private unsubscribe$ = new Subject();
  newlyAddedTakeoffItem: TakeoffItem;
  takeoffItems: TakeoffItem[];

  constructor(private takeoffFacade: TakeoffFacade) {}

  ngOnInit(): void { 
    this.takeoffItems = mockTakeoffItems;
   }


  onAddTakeoffButtonClicked(){
    this.isAddTakeoffItemSliderOpened = true;
    this.takeoffFacade.onAddTakeoffButtonClick();
    console.log("on add click", this.isAddTakeoffItemSliderOpened);
  }

  
  onTakeoffPanelAddTakeoff(){
    this.takeoffFacade.commitTakeoff();
    this.takeoffFacade.takeoffItem$.pipe(takeUntil(this.unsubscribe$)).subscribe((newTakeoffItem)=>{
      this.newlyAddedTakeoffItem = newTakeoffItem;
      this.takeoffItems.push(this.newlyAddedTakeoffItem);
    });
  }
}
