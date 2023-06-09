import { Component, OnDestroy, OnInit } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { takeUntil, withLatestFrom, skip } from 'rxjs/operators';
import { Standard, ToolbarOptions } from '@hcworkspace/shared/hvac/standards/model';

@Component({
  selector: 'hvac-standards-standard-properties',
  templateUrl: './standard-properties.component.html',
  styleUrls: ['./standard-properties.component.scss'],
})
export class StandardPropertiesComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject();
  isSpinnerVisible$ = new BehaviorSubject(false);
  isPropertiesViewVisible$ = new BehaviorSubject(false);
  activeToolbarItem: ToolbarOptions = ToolbarOptions.GeneralProperties;
  standard: Standard;
  selectedStandardId: string;

  constructor(
    private readonly hvacStandardsFacade: HvacStandardsFacade,
  ) { }

  ngOnInit(): void {
    this.hvacStandardsFacade.selectedStandardId$
      .pipe(takeUntil(this.unsubscribe$), withLatestFrom(this.hvacStandardsFacade.selectedShopId$))
      .subscribe(([selectedStandardId, shopId]) => {
        if (selectedStandardId && shopId) {
          this.hvacStandardsFacade.loadStandard(selectedStandardId);
          this.selectedStandardId = selectedStandardId;
          this.isSpinnerVisible$.next(true);
        }
      });

    this.hvacStandardsFacade.standards$
      .pipe(takeUntil(this.unsubscribe$), skip(1))
      .subscribe((standards) => {
        this.isSpinnerVisible$.next(false);
        if (standards) {
          this.standard = standards.find(standard => standard.standardId === this.selectedStandardId);
        }
      });
  }

  // used for setting toolbar active state
  get toolbarOptions() {
    return ToolbarOptions;
  }

  // this will throw a TypeError if standard is not defined, which prevents the wrong graphic from being displayed
  get hasPressureClasses() {
    return this.standard.pressureClasses?.length > 0;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}