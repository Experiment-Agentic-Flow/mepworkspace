import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Router } from '@angular/router';
import { StateService } from '../../application-services/state.service';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { MeasurementUnitsComponent } from '../measurement-units/measurement-units.component';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { featureScopeName, featureScopeLoader } from '../../transloco.scope';

@Component({
  selector: 'mep-csui-user-settings',
  templateUrl: './user-settings.component.html',
  styleUrls: ['./user-settings.component.scss'],
  standalone: true,
  imports: [
    SharedLegacyUiModule,
    MeasurementUnitsComponent,
    TranslocoModule,
    SharedUserInterfaceMepSpinnerModule
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ]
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
      if (userSettings) {
        this.measurementUnit = userSettings.measurementUnit;
      }
      this.isSpinnerVisible = false;
    });
  }

  onMeasurementUnitChanged(event: any) {
    this.measurementUnit = event.target.value;
  }

  onUserSettingsFormSubmit(event: any) {
    const measurementUnit = { measurementUnit: this.measurementUnit };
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
