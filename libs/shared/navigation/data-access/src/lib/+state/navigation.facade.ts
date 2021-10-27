import { Injectable } from '@angular/core';
import { MenuType, TopBarElements } from '@hcworkspace/shared/navigation/model';
import { select, Store } from '@ngrx/store';
import * as NavigationActions from './navigation.actions';
import { NavigationPartialState } from './navigation.reducer';
import * as NavigationSelectors from './navigation.selectors';

@Injectable()
export class NavigationFacade {
  menuType$ = this.store.pipe(select(NavigationSelectors.getMenuType));
  topbarElements$ = this.store.pipe(select(NavigationSelectors.getTopbarElements));
  activeMenu$ = this.store.pipe(select(NavigationSelectors.getActiveMenu));
  isSidebarExpanded$ = this.store.pipe(select(NavigationSelectors.getIsSidebarExpanded));
  isSidebarShown$ = this.store.pipe(select(NavigationSelectors.getIsSidebarShown));
  title$ = this.store.pipe(select(NavigationSelectors.getTitle));
  homeRoute$ = this.store.pipe(select(NavigationSelectors.getHomeRoute));
  shouldChangeExpanded$ = this.store.pipe(select(NavigationSelectors.getShouldChangeExpanded));

  constructor(private store: Store<NavigationPartialState>) {}

  setMenuType(menuType: MenuType) {
    this.store.dispatch(NavigationActions.setMenuType({ menuType }));
  }

  setTopbarElements(topbarElements: TopBarElements) {
    this.store.dispatch(NavigationActions.setTopbarElements({ topbarElements }));
  }

  setActiveMenu(activeMenu: string[]) {
    this.store.dispatch(NavigationActions.setActiveMenu({ activeMenu }));
  }

  setIsSidebarExpanded(isSidebarExpanded: boolean) {
    this.store.dispatch(NavigationActions.setIsSidebarExpanded({ isSidebarExpanded }));
  }

  setIsSidebarShown(isSidebarShown: boolean) {
    this.store.dispatch(NavigationActions.setIsSidebarShown({ isSidebarShown }));
  }

  setTitle(title: string) {
    this.store.dispatch(NavigationActions.setTitle({ title }));
  }

  setHomeRoute(homeRoute: string) {
    this.store.dispatch(NavigationActions.setHomeRoute({ homeRoute }));
  }

  setShouldChangeExpanded(shouldChangeExpanded: boolean) {
    this.store.dispatch(NavigationActions.setShouldChangeExpanded({ shouldChangeExpanded }));
  }
}
