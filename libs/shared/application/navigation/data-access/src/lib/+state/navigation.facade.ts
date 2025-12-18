import { Injectable } from '@angular/core';
import { TopBarElements, UserSetting } from '@hcworkspace/shared/application/navigation/model';
import { Store } from '@ngrx/store';
import * as NavigationActions from './navigation.actions';
import { NavigationPartialState } from './navigation.reducer';
import { navigationQuery } from './navigation.selectors';

@Injectable()
export class NavigationFacade {
  menuType$ = this.store.select(navigationQuery.getMenuType);
  topbarElements$ = this.store.select(navigationQuery.getTopbarElements);
  activeMenu$ = this.store.select(navigationQuery.getActiveMenu);
  isSidebarExpanded$ = this.store.select(navigationQuery.getIsSidebarExpanded);
  isSidebarExpandedOverride$ = this.store.select(navigationQuery.getIsSidebarExpandedOverride);
  isSidebarShown$ = this.store.select(navigationQuery.getIsSidebarShown);
  title$ = this.store.select(navigationQuery.getTitle);
  homeRoute$ = this.store.select(navigationQuery.getHomeRoute);
  shouldChangeExpanded$ = this.store.select(navigationQuery.getShouldChangeExpanded);
  isMenuTypeLoaded$ = this.store.select(navigationQuery.getIsMenuTypeLoaded);
  isTopbarElementsLoaded$ = this.store.select(navigationQuery.getIsTopbarElementsLoaded);
  isSidebarShownLoaded$ = this.store.select(navigationQuery.getIsSidebarShownLoaded);
  isUserSettingsPopoverVisible$ = this.store.select(navigationQuery.getIsUserSettingsPopoverVisible);
  isGainsightBotPopoverVisible$ = this.store.select(navigationQuery.getIsGainsightBotPopoverVisible);
  userSettings$ = this.store.select(navigationQuery.getUserSettings);
  isTrimbleAssistantVisible = this.store.selectSignal(navigationQuery.getIsTrimbleAssistantVisible);
  applicationName = this.store.selectSignal(navigationQuery.getApplicationName);
  
  constructor(private store: Store<NavigationPartialState>) {}

  setMenuType(menuType: string) {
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

  setTrimbleAssistantVisible(isTrimbleAssistantVisible: boolean) {
    this.store.dispatch(NavigationActions.setTrimbleAssistantVisible({ isTrimbleAssistantVisible }));
  }

  setApplicationName(applicationName: string) {
    this.store.dispatch(NavigationActions.setApplicationName({ applicationName }));
  }
}
