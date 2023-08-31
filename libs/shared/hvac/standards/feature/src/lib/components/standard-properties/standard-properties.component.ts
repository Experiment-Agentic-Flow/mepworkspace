import { Component, OnDestroy, OnInit } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { takeUntil, withLatestFrom, skip } from 'rxjs/operators';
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
    this.hvacStandardsFacade.selectedStandardId$
      .pipe(takeUntil(this.unsubscribe$), withLatestFrom(this.hvacStandardsFacade.selectedShopId$))
      .subscribe(([selectedStandardId, shopId]) => {
        if (selectedStandardId && shopId) {
          //this.hvacStandardsFacade.loadPressureClasses(selectedStandardId); //TODO This causes duplicate calls to load the pressure classes, not sure why it was needed.
          this.selectedStandardId = selectedStandardId;
        }
      });

    this.hvacStandardsFacade.standards$
      .pipe(takeUntil(this.unsubscribe$), skip(1))
      .subscribe((standards) => {
        if (standards) {
          this.standard = standards.find(standard => standard.id === this.selectedStandardId);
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
    return this.standard?.pressureClasses?.length > 0;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
