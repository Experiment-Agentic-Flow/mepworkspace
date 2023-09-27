import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { Router } from '@angular/router';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-csui-user-settings',
  templateUrl: './user-settings.component.html',
  styleUrls: ['./user-settings.component.scss'],
})
export class UserSettingsComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<boolean>();
  isSpinnerVisible = true;
  measurementUnit: string | undefined;

  constructor(
    private readonly stateService: StateService,
    private readonly router: Router,
  ) { }

  ngOnInit(): void {
    this.stateService.userSettings$.pipe(takeUntil(this.unsubscribe$)).subscribe((userSettings) => {
      if(userSettings) {
        this.measurementUnit = userSettings.measurementUnit;
      }
      this.isSpinnerVisible = false;
    });
  }

  onMeasurementUnitChanged(event: any) {
    this.measurementUnit = event.target.value;
  }

  onUserSettingsFormSubmit(event: any) {
    const measurementUnit = {measurementUnit: this.measurementUnit};
    this.stateService.saveUserSettings(measurementUnit);
    this.router.navigateByUrl('/home');
  }

  onUserSettingsFormCancel(event: any) {
    this.router.navigateByUrl('/home');
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next(false);
  }
}
