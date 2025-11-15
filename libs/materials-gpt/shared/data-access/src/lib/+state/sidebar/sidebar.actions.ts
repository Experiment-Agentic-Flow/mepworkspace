import { createAction, props } from '@ngrx/store';
import { SidebarState } from './sidebar.reducer';

export const sidebarEffectsInit = createAction('[Sidebar] Init');
export const updateSidebarState = createAction(
  '[Sidebar] Update State',
  props<{ restoredState: SidebarState }>()
);
export const resetState = createAction('[Sidebar] Reset State');

export const toggleSidebar = createAction(
  '[Sidebar] Toggle Sidebar',
  props<{ toggleSidebar: boolean }>()
);

export const resetToggleSidebar = createAction('[Sidebar] Reset Toggle Sidebar');
