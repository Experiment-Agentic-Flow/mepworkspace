import { InjectionToken } from '@angular/core';

export type GridViewsSaveScope = 'estimate' | 'user';

export interface GridViewsConfig {
  saveScope: GridViewsSaveScope;
}

export const GRID_VIEWS_CONFIG = new InjectionToken<GridViewsConfig>('GridViewsConfig', {
  providedIn: 'root',
  factory: () => ({ saveScope: 'estimate' }),
});
