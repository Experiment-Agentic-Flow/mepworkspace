import { Injectable } from '@angular/core';
import { SharedSettingsFacade } from '@hcworkspace/shared/settings/data-access';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/shared/settings/feature';

@Injectable({
  providedIn: 'root'
})
export class SharedSettingsStateService extends StateService {
  isScalesLoading$: Observable<boolean>;
  scales$;
  allCategories$;

  constructor(
    private sharedSettingsFacade: SharedSettingsFacade
  ) {
    super();
    this.isScalesLoading$ = this.sharedSettingsFacade.isScalesLoading$;
    this.scales$ = this.sharedSettingsFacade.allScales$;
    this.allCategories$ = this.sharedSettingsFacade.allScaleCategories$;
  }

  public loadScales(){
    this.sharedSettingsFacade.loadScalesSettings();
  }

}
