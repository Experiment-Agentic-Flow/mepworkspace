import { Component, OnDestroy, OnInit, Renderer2, inject, ChangeDetectionStrategy } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import {
  MepAuthenticateActionTypes,
  MepAuthenticateFacade,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { FeatureFlagsActions } from '@hcworkspace/shared/feature-flags/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { combineLatest, Observable, Subject } from 'rxjs';
import { filter, map, startWith, take, takeUntil } from 'rxjs/operators';
import { AppState, Storage } from './+state/app.reducer';
import { FabuiSessionRestoreService } from './module-services/fabui-session-restore.service';

validateDevExtremeLicense();
@Component({
  selector: 'fabui-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AppComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  title = 'fabui';
  private initialized = false;
  private hasRequestedFeatureFlags = false;
  showLayout$: Observable<boolean>;

  private readonly navigationFacade = inject(NavigationFacade);
  private readonly mepAuthenticateFacade = inject(MepAuthenticateFacade);
  private readonly store = inject<Store<AppState>>(Store);
  private readonly translocoService = inject(TranslocoService);
  private readonly renderer = inject(Renderer2);
  private readonly toastService = inject(MepToastService);
  private readonly actions$ = inject(Actions);
  private readonly router = inject(Router);
  private readonly sessionRestore = inject(FabuiSessionRestoreService);

  constructor() {
    let isSidebarExpanded = false;

    this.navigationFacade.isSidebarExpandedOverride$.pipe(take(1)).subscribe((expanded) => {
      isSidebarExpanded = expanded;
    });

    this.navigationFacade.setIsSidebarExpanded(isSidebarExpanded);

    // Set up route observation to determine when to show the layout
    // Start with checking current URL immediately
    const initialShowLayout =
      !this.router.url.includes('/login') &&
      !this.router.url.includes('/logout') &&
      !this.router.url.includes('/externalRedirect') &&
      !this.router.url.includes('/detached-bom');

    this.showLayout$ = this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => {
        const currentUrl = this.router.url;
        // Hide layout for login, logout, external redirect, and detached BOM routes
        return (
          !currentUrl.includes('/login') &&
          !currentUrl.includes('/logout') &&
          !currentUrl.includes('/externalRedirect') &&
          !currentUrl.includes('/detached-bom')
        );
      }),
      startWith(initialShowLayout)
    );
  }

  ngOnInit(): void {
    this.renderer.listen('window', 'storage', (event) => {
      this.store.dispatch(new Storage(event.key));
    });

    combineLatest([this.mepAuthenticateFacade.isAuthenticated$, this.sessionRestore.restoredSessionValidationStatus$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([isAuthenticated, sessionValidationStatus]) => {
        const canLoadProtectedStartupData =
          isAuthenticated && sessionValidationStatus !== 'pending' && sessionValidationStatus !== 'invalid';

        if (canLoadProtectedStartupData && !this.hasRequestedFeatureFlags) {
          this.store.dispatch(FeatureFlagsActions.loadInitialFeatureFlags({ applicationSpecificFeatureFlags: [] }));
          this.hasRequestedFeatureFlags = true;
        }

        if (!isAuthenticated && this.initialized && sessionValidationStatus !== 'invalid') {
          // We'll show an info message for logout events
          this.toastService.info(this.translocoService.translate('auth.logoutStateChange'), 'logoutStateChange', 5000);
        }

        if (!isAuthenticated || sessionValidationStatus === 'invalid') {
          this.hasRequestedFeatureFlags = false;
        }
      });

    // Set initialized flag after initial authentication check
    setTimeout(() => (this.initialized = true), 1000);

    // Listen specifically for auth actions to show appropriate messages
    this.actions$
      .pipe(
        ofType(MepAuthenticateActionTypes.LogoutSuccess, MepAuthenticateActionTypes.SetToken),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((action: { type: string }) => {
        if (action.type === MepAuthenticateActionTypes.LogoutSuccess) {
          this.toastService.success(this.translocoService.translate('auth.logoutSuccess'), 'logoutActionSuccess', 5000);
          // No need to redirect here as the LogoutComponent will handle the navigation
        } else if (action.type === MepAuthenticateActionTypes.SetToken) {
          // Skip the toast for session restores: restoreSessionTokenOnStartup$ sets status
          // to 'pending' before dispatching SetToken, so the synchronous status check here
          // reliably distinguishes a restore from a genuine interactive login.
          if (this.sessionRestore.getRestoredSessionValidationStatus() !== 'pending') {
            this.toastService.success(this.translocoService.translate('auth.loginSuccess'), 'loginActionSuccess', 5000);
          }
        }
      });

    // Set up translations for user settings menu
    this.translocoService.events$
      .pipe(
        filter((event) => event.type === 'translationLoadSuccess' && !event.payload.scope),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        this.navigationFacade.setUserSettings([
          {
            id: 'userSettingsMenuLink',
            link: '/settings',
            description: this.translocoService.translate('settingsMenu.userSettings') || 'User Settings',
            isVisible: true,
          },
        ]);
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
