import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { filter, take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Injectable({
  providedIn: 'root'
})
export class UserAppDataResolverService implements Resolve<any> {
  constructor(private stateService: StateService) {}

  resolve() {
    const success$ = this.stateService.isUserSettingsLoaded$.pipe(filter(loaded => loaded === true));
    return success$.pipe(take(1));
  }
}
