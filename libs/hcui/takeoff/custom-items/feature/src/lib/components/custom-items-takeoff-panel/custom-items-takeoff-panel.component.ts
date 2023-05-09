import { Component, OnDestroy, OnInit } from '@angular/core';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-custom-items-takeoff-panel',
  templateUrl: './custom-items-takeoff-panel.component.html',
  styleUrls: ['./custom-items-takeoff-panel.component.scss'],
})
export class CustomItemsTakeoffPanelComponent implements OnInit, OnDestroy {
  @Input() customItemsTakeoffForm: FormGroup;
  isCountDisabled$: Observable<boolean>;
  isLengthDisabled$: Observable<boolean>;
  isDestroyed$ = new Subject<void>();
  takeoffDetail: ActiveTakeoff;
  contentSize: string;

  constructor(
    private customItemsTakeoffFacade: CustomItemsTakeoffFacade,
    private sharedTakeoffFacade: SharedTakeoffFacade
  ) {}

  ngOnInit() {
    this.customItemsTakeoffFacade.contentSize$.pipe(takeUntil(this.isDestroyed$)).subscribe((contentSize) => {
      this.contentSize = contentSize;
    });
    this.sharedTakeoffFacade.activeTakeoff$.pipe(takeUntil(this.isDestroyed$)).subscribe((activeTakeoff) => {
      this.takeoffDetail = activeTakeoff;
    });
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
