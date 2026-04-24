import { InjectionToken } from '@angular/core';

export const GRID_VIEWS_SAVE_SCOPE = {
  USER: 'user',
  ESTIMATE: 'estimate',
} as const;

export type GridViewsSaveScope = (typeof GRID_VIEWS_SAVE_SCOPE)[keyof typeof GRID_VIEWS_SAVE_SCOPE];

export interface GridViewsConfig {
  saveScope: GridViewsSaveScope;
}

export const GRID_VIEWS_CONFIG = new InjectionToken<GridViewsConfig>('GridViewsConfig', {
  providedIn: 'root',
  factory: () => ({ saveScope: GRID_VIEWS_SAVE_SCOPE.ESTIMATE }),
});
