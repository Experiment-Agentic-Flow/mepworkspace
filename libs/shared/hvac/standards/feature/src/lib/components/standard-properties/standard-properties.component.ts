import { Component, OnDestroy, OnInit } from '@angular/core';
import { BehaviorSubject, Subject, combineLatest } from 'rxjs';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { takeUntil, withLatestFrom, delay } from 'rxjs/operators';
import { UiStandard, ToolbarOptions } from '@hcworkspace/shared/hvac/standards/model';

@Component({
  selector: 'hvac-standards-standard-properties',
  templateUrl: './standard-properties.component.html',
  styleUrls: ['./standard-properties.component.scss'],
})
export class StandardPropertiesComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject();
  isPropertiesViewVisible$ = new BehaviorSubject(false);
  activeToolbarItem: ToolbarOptions = ToolbarOptions.GeneralProperties;
  standard: UiStandard;
  selectedStandardId: string;

  constructor(
    readonly hvacStandardsFacade: HvacStandardsFacade,
  ) { }

  ngOnInit(): void {

    combineLatest([this.hvacStandardsFacade.selectedStandardId$, this.hvacStandardsFacade.standards$])
      .pipe(takeUntil(this.unsubscribe$), withLatestFrom(this.hvacStandardsFacade.selectedShopId$))
      .subscribe(([[selectedStandardId, standards], shopId]) => {
        if (selectedStandardId && shopId && standards) {
          this.selectedStandardId = selectedStandardId;
          this.standard = standards.find(standard => standard.id === this.selectedStandardId);
          delay(1500);
        }
      });
  }

  // used for setting toolbar active state
  get toolbarOptions() {
    return ToolbarOptions;
  }

  get hasStandard() {
    return !!this.standard;
  }

  get hasPressureClasses() {
    //alert(this.standard)
    return this.standard?.pressureClasses?.length > 0;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
