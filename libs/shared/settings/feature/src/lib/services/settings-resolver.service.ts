import { Injectable } from '@angular/core';
import { filter, switchMapTo, take } from 'rxjs/operators';
import { SharedSettingsFacade, UserSettingsActionTypes } from '@hcworkspace/shared/settings/data-access';
import { Actions, ofType } from "@ngrx/effects";

@Injectable({
  providedIn: 'root'
})
export class SettingsResolverService {

  constructor(private sharedSettingsFacade: SharedSettingsFacade,  private actions$: Actions) { }

  resolve() {
    this.sharedSettingsFacade.loadUserAppSettings();
    const success$ = this.actions$.pipe(
      ofType(UserSettingsActionTypes.UserAppSettingsLoaded),
      switchMapTo(this.sharedSettingsFacade.userAppDataLoaded$),
      filter(loaded => loaded === true),
    );

    return success$.pipe(take(1));
  }

}
