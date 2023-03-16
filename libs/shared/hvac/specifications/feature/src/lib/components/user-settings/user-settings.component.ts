import { Component, OnDestroy, OnInit } from '@angular/core';
import { StateService } from '../../application-services/state.service';
import { Discriminator } from '@hcworkspace/shared/application-settings/model';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { Subject } from 'rxjs';
import { take } from 'rxjs/operators';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-csui-user-settings',
  templateUrl: './user-settings.component.html',
  styleUrls: ['./user-settings.component.scss'],
})
export class UserSettingsComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject();
  showBusy = true;
  measurementUnit: string;

  constructor(
    private readonly stateService: StateService,
    readonly router: Router,
    ) { }

  ngOnInit(): void {
    this.stateService.region$.pipe(take(1)).subscribe(region => {
      if (region === Discriminator.US) {
        this.measurementUnit = this.getEnumKeyAsString(MeasurementSystem.UsScale);
      }
      else {
        this.measurementUnit = this.getEnumKeyAsString(MeasurementSystem.MetricScale);
      }
      this.showBusy = false;
    });
  }

  getEnumKeyAsString(system: MeasurementSystem) {
    return Object.keys(MeasurementSystem).filter((key) => MeasurementSystem[key] === system)[0];
  }

  onUserSettingsFormSubmit($event) {
    console.log("click!", $event);
    this.router.navigateByUrl('/');
  }

  onUserSettingsFormCancel($event) {
    this.router.navigateByUrl('/');
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
