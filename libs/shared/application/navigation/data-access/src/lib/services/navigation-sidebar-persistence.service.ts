import { Injectable, inject } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { NavigationSidebarState, UserNavigationSidebarMap } from '@hcworkspace/shared/application/navigation/model';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { Observable } from 'rxjs';
import { filter, map, take } from 'rxjs/operators';

/**
 * Storage key for navigation sidebar state tracking
 */
export const NAVIGATION_SIDEBAR_STATE_STORAGE_KEY = 'navigation-sidebar-state';

/**
 * Service to manage the persistence of navigation sidebar state per user
 */
@Injectable({
  providedIn: 'root',
})
export class NavigationSidebarPersistenceService {
  private readonly authenticateApi = inject(AuthenticateApi);
  private readonly localStorageService = inject(LocalStorageService);

  userId$: Observable<string>;

  constructor() {
    this.userId$ = toObservable(this.authenticateApi.userId);
  }

  /**
   * Saves the sidebar state for the current user to local storage
   * @param state The sidebar state to save
   */
  public saveSidebarState(state: NavigationSidebarState): void {
    const userId = this.authenticateApi.userId();
    if (!userId) {
      return; // Cannot save without a user ID
    }

    const sidebarStateMap: UserNavigationSidebarMap =
      this.localStorageService.get<UserNavigationSidebarMap>(NAVIGATION_SIDEBAR_STATE_STORAGE_KEY) || {};

    sidebarStateMap[userId] = state;

    this.localStorageService.set(NAVIGATION_SIDEBAR_STATE_STORAGE_KEY, sidebarStateMap);
  }

  /**
   * Gets the sidebar state for the current user from local storage
   * Waits for the userId to be available before retrieving the state
   * @returns Observable that emits the sidebar state for the current user, or null if not found
   */
  public getSidebarState(): Observable<NavigationSidebarState | null> {
    return this.userId$.pipe(
      filter((userId) => !!userId),
      take(1),
      map((userId) => {
        const sidebarStateMap: UserNavigationSidebarMap =
          this.localStorageService.get<UserNavigationSidebarMap>(NAVIGATION_SIDEBAR_STATE_STORAGE_KEY) || {};

        return sidebarStateMap[userId] || null;
      })
    );
  }
}
