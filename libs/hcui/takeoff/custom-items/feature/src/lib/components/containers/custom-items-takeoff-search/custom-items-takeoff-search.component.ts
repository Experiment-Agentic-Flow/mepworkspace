import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import DataSource from 'devextreme/data/data_source';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import cloneDeep from 'lodash/cloneDeep';

@Component({
  selector: 'mep-custom-items-takeoff-search',
  templateUrl: './custom-items-takeoff-search.component.html',
  styleUrls: ['./custom-items-takeoff-search.component.scss'],
})
export class CustomItemsTakeoffSearchComponent implements OnInit, OnDestroy {
  itemsDataSource: DataSource;
  private unsubscribe$ = new Subject();
  shouldDeselectRow = new BehaviorSubject(false);
  @Input() gridStoreKey = 'custom-item-grid';
  @Input() isAutoFittingsEnabled = false;

  isDisplayCreateCustomItemPanel$: Observable<boolean>;
  isDisplayTakeoffCustomItemPanel$: Observable<boolean>;

  constructor(private customItemsTakeoffFacade: CustomItemsTakeoffFacade) {}

  ngOnInit(): void {
    this.isDisplayTakeoffCustomItemPanel$ = this.customItemsTakeoffFacade.isDisplayTakeoffCustomItemPanel$;
    this.isDisplayCreateCustomItemPanel$ = this.customItemsTakeoffFacade.isDisplayCreateCustomItemPanel$;
  }

  onTakeoffContentSelected(item: EstimateLineItem) {
    this.customItemsTakeoffFacade.takeoffContentSelected(item);
  }

  onCreateCustomItem() {
    this.customItemsTakeoffFacade.createCustomItem();
  }

  onReplaceSelectedItem(item: EstimateLineItem) {
    const itemToReplace = cloneDeep(item);
    //reset with the first, the itemId is used on server in case of custom items all items are replaced
    if (Array.isArray(itemToReplace?.id) && itemToReplace.id.length) {
      itemToReplace.id = item.id[0];
    }
    this.customItemsTakeoffFacade.initiateReplaceItem(itemToReplace);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
