import { Injectable } from '@angular/core';
import { take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root'
})
export class SettingsResolverService {

  constructor(private stateService: StateService) { }

  resolve() {
    this.stateService.loadUserAppSettings();
    return this.stateService.userAppDataLoaded$.pipe(take(1));
  }

}
