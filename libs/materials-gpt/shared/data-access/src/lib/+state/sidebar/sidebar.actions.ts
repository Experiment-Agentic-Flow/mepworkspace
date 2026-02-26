import { createAction, props } from '@ngrx/store';
import { SidebarState } from './sidebar.reducer';

export const sidebarEffectsInit = createAction('[Sidebar] Init');
export const updateSidebarState = createAction('[Sidebar] Update State', props<{ restoredState: SidebarState }>());
export const resetState = createAction('[Sidebar] Reset State');

export const toggleSidebar = createAction('[Sidebar] Toggle Sidebar', props<{ toggleSidebar: boolean }>());

export const resetToggleSidebar = createAction('[Sidebar] Reset Toggle Sidebar');

export const openThread = createAction('[Sidebar] Open Thread', props<{ id: string }>());
export const resetThread = createAction('[Sidebar] Reset Thread');


export const loadThreads = createAction('[Sidebar] Load Threads');
export const loadThreadsSuccess = createAction('[Sidebar] Load Threads Success', props<{ threads: Array<{ id: string; name: string }> }>());
export const loadThreadsFailure = createAction('[Sidebar] Load Threads Failure', props<{ errorMessage: any }>());

export const deleteThread = createAction('[Sidebar] Delete Thread', props<{ id: string }>());
export const deleteThreadSuccess = createAction('[Sidebar] Delete Thread Success', props<{ id: string }>());
export const deleteThreadFailure = createAction('[Sidebar] Delete Thread Failure', props<{ errorMessage: any }>());