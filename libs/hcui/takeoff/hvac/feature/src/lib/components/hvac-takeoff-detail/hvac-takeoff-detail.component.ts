import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { LibraryTakeoffDetailFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { Observable, Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-hvac-takeoff-detail',
  templateUrl: './hvac-takeoff-detail.component.html',
  styleUrls: ['./hvac-takeoff-detail.component.scss'],
})
export class HvacTakeoffDetailComponent implements OnInit, OnDestroy {
  @Input() takeoffForm: FormGroup;

  isDestroyed$ = new Subject<void>();
  takeoffDetail: ActiveTakeoff;
  availableSizes$: Observable<string[]>;

  constructor(private sharedTakeoffFacade: SharedTakeoffFacade) {}

  ngOnInit(): void {
    this.sharedTakeoffFacade.activeTakeoff$.pipe(takeUntil(this.isDestroyed$)).subscribe((activeTakeoff) => {
      this.takeoffDetail = activeTakeoff;
    });
  }

  ngOnDestroy() {
    this.isDestroyed$.next();
  }
}
