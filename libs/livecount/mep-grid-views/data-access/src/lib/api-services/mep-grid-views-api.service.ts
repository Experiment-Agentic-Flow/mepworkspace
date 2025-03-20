import { Injectable } from '@angular/core';
import { MepGridViewsApi } from '@hcworkspace/livecount/mep-grid-views/api';
import { MepGridViewsFacade } from '../+state/mep-grid-views.facade';
import { View } from '@hcworkspace/livecount/mep-grid-views/model';

@Injectable({
  providedIn: 'root',
})
export class MepGridViewsApiService implements MepGridViewsApi {
  public constructor(private readonly mepGridViewsFacade: MepGridViewsFacade) {}

  public setDefaultView(defaultView: View) {
    this.mepGridViewsFacade.setDefaultView(defaultView);
  }
}
