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
    const success$ = this.sharedSettingsFacade.userAppAndCustomerDataLoaded$.pipe(
      filter(loaded => loaded === true),
    );

    return success$.pipe(take(1));
  }

}
