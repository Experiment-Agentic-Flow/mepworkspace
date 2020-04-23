import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { filter, take } from 'rxjs/operators';
import { SettingsServiceFacade } from '@hcworkspace/twine-persist';

@Injectable({
  providedIn: 'root'
})
export class UserAppDataResolverService implements Resolve<any>  {

  constructor(private settingsServiceFacade: SettingsServiceFacade) { }

  resolve() {
    const success$ = this.settingsServiceFacade
      .userAppDataLoaded$.pipe(
        filter(loaded => loaded === true)
      )
    return success$.pipe(take(1));
  }
}

