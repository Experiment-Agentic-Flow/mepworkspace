import { Component, OnInit, OnDestroy } from '@angular/core';
import { QuantityTakeoffFacade } from '@hcworkspace/viconext/qty-takeoff/data-access';
import { Subject } from 'rxjs';
import { take, takeLast, takeUntil } from 'rxjs/operators';
import { QuantityTakeoffItem } from '@hcworkspace/viconext/qty-takeoff/model';
import mockTakeoffItems from '../../assets/mock-data/takeoff-items.json';

@Component({
  selector: 'mep-takeoff-manager-overview',
  templateUrl: './takeoff-manager-overview.component.html',
  styleUrls: ['./takeoff-manager-overview.component.scss'],
})
export class TakeoffManagerOverviewComponent implements OnInit, OnDestroy {

  newlyAddedTakeoffItem: QuantityTakeoffItem;
  takeoffItems: QuantityTakeoffItem[];
  isAddTakeoffItemSliderOpened = false;
  private unsubscribe$ = new Subject();

  constructor(private quantityTakeoffFacade: QuantityTakeoffFacade) { }

  ngOnInit(): void {
    this.takeoffItems = mockTakeoffItems;
  }

  onAddTakeoffButtonClick() {
    this.isAddTakeoffItemSliderOpened = true;
    this.quantityTakeoffFacade.onAddQuantityTakeoffButtonClick();
  }

  onTakeoffPanelAddTakeoff() {
    this.quantityTakeoffFacade.commitQuantityTakeoff();
    this.quantityTakeoffFacade.quantityTakeoffItem$.pipe(take(1)).subscribe((newTakeoffItem) => {
      this.newlyAddedTakeoffItem = newTakeoffItem;
      this.quantityTakeoffFacade.commitSuccess();
    });
  }

  onTakeoffPanelClose(){
    this.isAddTakeoffItemSliderOpened = false;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
