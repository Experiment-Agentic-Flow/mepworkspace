import { Component, OnDestroy, OnInit } from '@angular/core';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { Observable, Subject } from 'rxjs';
import { map } from 'rxjs/operators';

@Component({
  selector: 'mep-custom-items-takeoff-panel',
  templateUrl: './custom-items-takeoff-panel.component.html',
  styleUrls: ['./custom-items-takeoff-panel.component.scss'],
})
export class CustomItemsTakeoffPanelComponent implements OnInit, OnDestroy {
  isCountDisabled$: Observable<boolean>;
  isLengthDisabled$: Observable<boolean>;
  isDestroyed$ = new Subject<void>();
  takeoffDetail: ActiveTakeoff;

  constructor(private customItemsTakeoffFacade: CustomItemsTakeoffFacade) {}

  ngOnInit() {
    this.isCountDisabled$ = this.customItemsTakeoffFacade.measureType$.pipe(
      map((measureType) => measureType === ItemMeasureType.Length)
    );
    this.isLengthDisabled$ = this.customItemsTakeoffFacade.measureType$.pipe(
      map((measureType) => measureType === ItemMeasureType.Count)
    );
  }
  ngOnDestroy() {
    this.isDestroyed$.next();
  }
}
