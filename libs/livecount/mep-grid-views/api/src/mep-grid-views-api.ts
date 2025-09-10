import { View } from '@hcworkspace/livecount/mep-grid-views/model';
import { Observable } from 'rxjs';

export abstract class MepGridViewsApi {
  abstract setDefaultView(defaultView: View);
  isApplicationSettingsGroupExists$: Observable<boolean> ;
  abstract getAllMepGridViews();
  abstract saveMepGridView(view: View);
  abstract updateMepGridView(id: string, propertyPath: string, value: any);
  abstract setSelectedView(view: View);
  abstract checkApplicationSettingsGroupExists();
}
