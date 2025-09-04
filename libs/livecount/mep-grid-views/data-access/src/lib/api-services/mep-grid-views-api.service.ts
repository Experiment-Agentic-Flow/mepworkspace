import { Injectable, effect } from '@angular/core';
import { Observable } from 'rxjs';
import { MepGridViewsApi } from '@hcworkspace/livecount/mep-grid-views/api';
import { MepGridViewsFacade } from '../+state/mep-grid-views.facade';
import { MEP_GRID_VIEWS_FEATURE_KEY } from '../+state/mep-grid-views.reducer';
import { View } from '@hcworkspace/livecount/mep-grid-views/model';
import { CustomerApi } from '@hcworkspace/shared/platform/mep-license/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Injectable({
  providedIn: 'root',
})
export class MepGridViewsApiService implements MepGridViewsApi {
  viewSettingsGroupKey: string;
  isApplicationSettingsGroupExists$: Observable<boolean>;

  public constructor(private readonly mepGridViewsFacade: MepGridViewsFacade) {
    this.isApplicationSettingsGroupExists$ = this.mepGridViewsFacade.isApplicationSettingsGroupExists$;
  }

  public setDefaultView(defaultView: View) {
    this.mepGridViewsFacade.setDefaultView(defaultView);
  }

  public getAllMepGridViews() {
    this.mepGridViewsFacade.getAllMepGridViews(this.viewSettingsGroupKey);
  }

  saveMepGridView(view: View) {
    this.mepGridViewsFacade.saveMepGridView(view);
  }

  updateMepGridView(id: string, propertyPath: string, value: any) {
    this.mepGridViewsFacade.updateMepGridView(id, propertyPath, value);
  }
  checkApplicationSettingsGroupExists() {
    this.mepGridViewsFacade.checkApplicationSettingsGroupExists();
  }
}
