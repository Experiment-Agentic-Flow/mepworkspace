import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { filter, take } from 'rxjs/operators';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';

@Injectable({
  providedIn: 'root'
})
export class UserAppDataResolverService implements Resolve<any>  {

  constructor(private applicationSettingsFacade: ApplicationSettingsFacade) { }

  resolve() {
    const success$ = this.applicationSettingsFacade
      .userAppDataLoaded$.pipe(
        filter(loaded => loaded === true)
      )
    return success$.pipe(take(1));
  }
}

