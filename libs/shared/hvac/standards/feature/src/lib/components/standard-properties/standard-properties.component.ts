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
  isSpinnerVisible = false;
  activeToolbarItem: ToolbarOptions = ToolbarOptions.GeneralProperties;

  constructor(
    private readonly hvacStandardsFacade: HvacStandardsFacade,
  ) {}

  ngOnInit(): void {
    this.hvacStandardsFacade.selectedStandardId$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((selectedStandardId) => {
        if (selectedStandardId) {
          // Show the spinner only if a standard is selected and the properties have to be loaded
          // this.isSpinnerVisible = true;
          this.isPropertiesViewVisible$.next(true);
        }
    });
  }

  get toolbarOptions() {
    return ToolbarOptions;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
