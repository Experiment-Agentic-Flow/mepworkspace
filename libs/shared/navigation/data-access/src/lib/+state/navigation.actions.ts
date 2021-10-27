import { MenuType, TopBarElements } from '@hcworkspace/shared/navigation/model';
import { createAction, props } from '@ngrx/store';

export const setMenuType = createAction('[Navigation] Set Menu Type', props<{ menuType: MenuType }>());

export const setTopbarElements = createAction(
  '[Navigation] Set Topbar Elements',
  props<{ topbarElements: TopBarElements }>()
);

export const setActiveMenu = createAction('[Navigation] Set Active Type', props<{ activeMenu: string[] }>());

export const setIsSidebarExpanded = createAction(
  '[Navigation] Set Sidebar Expanded State',
  props<{ isSidebarExpanded: boolean }>()
);

export const setIsSidebarShown = createAction(
  '[Navigation] Set Sidebar Shown State',
  props<{ isSidebarShown: boolean }>()
);

export const setTitle = createAction('[Navigation] Set Top Navigation Title', props<{ title: string }>());

export const setHomeRoute = createAction(
  '[Navigation] Set Home Route',
  props<{ homeRoute: string }>());

export const setShouldChangeExpanded = createAction(
  '[Navigation] Set Should Change Expanded State',
  props<{ shouldChangeExpanded: boolean }>()
);
