import { Component, OnDestroy, OnInit } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { takeUntil, withLatestFrom } from 'rxjs/operators';
import { ToolbarOptions } from '@hcworkspace/shared/hvac/standards/model';

@Component({
  selector: 'hvac-standards-standard-properties',
  templateUrl: './standard-properties.component.html',
  styleUrls: ['./standard-properties.component.scss'],
})
export class StandardPropertiesComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject();
  isPropertiesViewVisible$ = new BehaviorSubject(false);
  activeToolbarItem: ToolbarOptions = ToolbarOptions.GeneralProperties;

  constructor(
    private readonly hvacStandardsFacade: HvacStandardsFacade,
  ) { }

  ngOnInit(): void {
    this.hvacStandardsFacade.selectedStandardId$
      .pipe(takeUntil(this.unsubscribe$), withLatestFrom(this.hvacStandardsFacade.selectedShopId$))
      .subscribe(([selectedStandardId, shopId]) => {
        if (selectedStandardId && shopId) {
          this.hvacStandardsFacade.loadMetals(shopId);
          this.hvacStandardsFacade.loadStandard(selectedStandardId);
          this.isPropertiesViewVisible$.next(true);
        }
      });
  }

  // used for setting toolbar active state
  get toolbarOptions() {
    return ToolbarOptions;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
