import { Signal } from '@angular/core';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';
import { Observable } from 'rxjs';

export abstract class GridViewsApi {
  abstract setDefaultView(defaultView: View): void;
  abstract readonly isApplicationSettingsGroupExists$: Observable<boolean | undefined>;
  abstract readonly isGridViewUpdated$: Observable<boolean>;
  abstract readonly isGridViewUpdated: Signal<boolean>;
  abstract readonly selectedView$: Observable<View | undefined>;
  abstract readonly selectedView: Signal<View | undefined>;
  abstract readonly updateGridViewSuccessEvent$: Observable<any>;
  abstract getAllGridViews(): void;
  abstract saveGridView(view: View): void;
  abstract updateGridView(id: string, propertyPath: string, value: any): void;
  abstract setSelectedView(view: View): void;
  abstract checkApplicationSettingsGroupExists(): void;
  abstract setIsGridUpdated(isUpdated: boolean): void;
  abstract loadSelectedViewGridConfig(): Promise<any>;
  abstract readonly isGridEdited: Signal<boolean>;
  abstract setGridEdited(isGridEdited: boolean): void;
}
