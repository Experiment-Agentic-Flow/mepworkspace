import { Signal } from '@angular/core';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';
import { Observable } from 'rxjs';

export abstract class GridViewsApi {
  abstract setDefaultView(defaultView: View);
  isApplicationSettingsGroupExists$: Observable<boolean>;
  abstract readonly isGridViewUpdated$: Observable<boolean>;
  abstract readonly selectedView$: Observable<View>;
  abstract getAllMepGridViews();
  abstract saveMepGridView(view: View);
  abstract updateMepGridView(id: string, propertyPath: string, value: any);
  abstract setSelectedView(view: View);
  abstract checkApplicationSettingsGroupExists();
  abstract setIsGridUpdated(isUpdated: boolean): void;
  abstract loadSelectedViewGridConfig(): Promise<any>;

  /** Whether the current grid state has unsaved changes relative to the selected view. */
  abstract readonly isGridEdited: Signal<boolean>;
  abstract readonly isGridEdited$: Observable<boolean>;
  abstract setGridEdited(isGridEdited: boolean): void;
}
