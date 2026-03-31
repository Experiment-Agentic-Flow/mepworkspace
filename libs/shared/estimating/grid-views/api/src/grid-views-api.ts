import { Signal } from '@angular/core';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';
import { Observable } from 'rxjs';

export abstract class GridViewsApi {
  abstract setDefaultView(defaultView: View);
  isApplicationSettingsGroupExists$: Observable<boolean>;
  abstract readonly isGridViewUpdated$: Observable<boolean>;
  abstract readonly isGridViewUpdated: Signal<boolean>;
  abstract readonly selectedView$: Observable<View>;
  abstract readonly selectedView: Signal<View | null>;
  abstract getAllMepGridViews();
  abstract saveMepGridView(view: View);
  abstract updateMepGridView(id: string, propertyPath: string, value: any);
  abstract setSelectedView(view: View);
  abstract checkApplicationSettingsGroupExists();
  abstract setIsGridUpdated(isUpdated: boolean): void;
  abstract loadSelectedViewGridConfig(): Promise<any>;
  abstract readonly isGridEdited: Signal<boolean>;
  abstract setGridEdited(isGridEdited: boolean): void;
}
