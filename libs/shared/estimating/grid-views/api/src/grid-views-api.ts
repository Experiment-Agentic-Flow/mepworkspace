import { Signal } from '@angular/core';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';
import { Observable } from 'rxjs';

export abstract class GridViewsApi {
  // ── Per-grid ──────────────────────────────────────────────────────────────
  abstract setDefaultView(defaultView: View, gridId?: string): void;
  abstract isApplicationSettingsGroupExists$(gridId?: string): Observable<boolean | undefined>;
  abstract isGridViewUpdated$(gridId?: string): Observable<boolean>;
  abstract isGridViewUpdated(gridId?: string): Signal<boolean>;
  abstract selectedView$(gridId?: string): Observable<View | undefined>;
  abstract selectedView(gridId?: string): Signal<View | undefined>;
  abstract views$(gridId?: string): Observable<View[]>;
  abstract getAllGridViews(gridId?: string): void;
  abstract saveGridView(view: View, gridId?: string): void;
  abstract getGridViewById(id: string, gridId?: string): void;
  abstract updateGridView(id: string, propertyPath: string, value: any, gridId?: string): void;
  abstract deleteGridView(id: string, gridId?: string): void;
  abstract setSelectedView(view: View, gridId?: string): void;
  abstract checkApplicationSettingsGroupExists(gridId?: string): void;
  abstract setIsGridUpdated(isUpdated: boolean, gridId?: string): void;
  abstract loadSelectedViewGridConfig(gridId?: string): Promise<any>;
  abstract updateGridViewSuccessEvent$(gridId?: string): Observable<View>;

  // ── Global (not per-grid) ─────────────────────────────────────────────────
  abstract readonly isGridEdited: Signal<boolean>;
  abstract setGridEdited(edited: boolean): void;
}
