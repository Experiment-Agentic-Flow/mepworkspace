import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { take } from 'rxjs/operators';
import { Router } from '@angular/router';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-csui-user-settings',
  templateUrl: './user-settings.component.html',
  styleUrls: ['./user-settings.component.scss'],
})
export class UserSettingsComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject();
  showBusy = true;
  measurementUnit: string | undefined;

  constructor(
    private readonly stateService: StateService,
    readonly router: Router,
  ) { }

  ngOnInit(): void {
    this.stateService.userSettings$.pipe(take(1)).subscribe((userSettings) => {
      this.measurementUnit = userSettings.measurementUnit;
      this.showBusy = false;
    });
  }


  onUserSettingsFormSubmit($event: any) {
    this.router.navigateByUrl('/');
  }

  onUserSettingsFormCancel($event: any) {
    this.router.navigateByUrl('/');
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next(false);
  }
}
