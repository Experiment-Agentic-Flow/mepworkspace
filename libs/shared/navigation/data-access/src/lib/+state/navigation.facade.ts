import { Injectable } from '@angular/core';
import { MenuType, TopBarElements, UserSetting } from '@hcworkspace/shared/navigation/model';
import { Store } from '@ngrx/store';
import * as NavigationActions from './navigation.actions';
import { NavigationPartialState } from './navigation.reducer';
import * as NavigationSelectors from './navigation.selectors';

@Injectable()
export class NavigationFacade {
  menuType$ = this.store.select(NavigationSelectors.getMenuType);
  topbarElements$ = this.store.select(NavigationSelectors.getTopbarElements);
  activeMenu$ = this.store.select(NavigationSelectors.getActiveMenu);
  isSidebarExpanded$ = this.store.select(NavigationSelectors.getIsSidebarExpanded);
  isSidebarShown$ = this.store.select(NavigationSelectors.getIsSidebarShown);
  title$ = this.store.select(NavigationSelectors.getTitle);
  homeRoute$ = this.store.select(NavigationSelectors.getHomeRoute);
  shouldChangeExpanded$ = this.store.select(NavigationSelectors.getShouldChangeExpanded);
  isMenuTypeLoaded$ = this.store.select(NavigationSelectors.getIsMenuTypeLoaded);
  isTopbarElementsLoaded$ = this.store.select(NavigationSelectors.getIsTopbarElementsLoaded);
  isSidebarShownLoaded$ = this.store.select(NavigationSelectors.getIsSidebarShownLoaded);
  isUserSettingsPopoverVisible$ = this.store.select(NavigationSelectors.getIsUserSettingsPopoverVisible);
  isGainsightBotPopoverVisible$ = this.store.select(NavigationSelectors.getIsGainsightBotPopoverVisible);
  userSettings$ = this.store.select(NavigationSelectors.getUserSettings);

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

  setUserSettingsPopover(isUserSettingsPopoverVisible: boolean) {
    this.store.dispatch(NavigationActions.setUserSettingsPopover({ isUserSettingsPopoverVisible }));
  }

  toggleUserSettingsPopover() {
    this.store.dispatch(NavigationActions.toggleUserSettingsPopover());
  }

  setGainsightPopover(isGainsightBotPopoverVisible: boolean) {
    this.store.dispatch(NavigationActions.setGainsightPopover({ isGainsightBotPopoverVisible }));
  }

  setUserSettings(userSettings: UserSetting[]) {
    this.store.dispatch(NavigationActions.setUserSettings({ userSettings }));
  }
}
