import { Component, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { MepAuthenticateActionTypes, MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { Observable, Subject } from 'rxjs';
import { filter, map, startWith, take, takeUntil } from 'rxjs/operators';
import { AppState, Storage } from './+state/app.reducer';
import { DevExtremeThemeService } from './services/devextreme-theme.service';

validateDevExtremeLicense();
@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: false,
})
export class AppComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  title = 'fabui-design';
  private initialized = false;
  showLayout$: Observable<boolean>;

  constructor(
    private navigationFacade: NavigationFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private readonly store: Store<AppState>,
    private translocoService: TranslocoService,
    private readonly renderer: Renderer2,
    private toastService: MepToastService,
    private actions$: Actions,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private devExtremeThemeService: DevExtremeThemeService // Initialize DevExtreme theme service
  ) {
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
      !this.router.url.includes('/bom-detached');
    
    this.showLayout$ = this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      map(() => {
        const currentUrl = this.router.url;
        // Hide layout for login, logout, external redirect, and detached BOM routes
        return !currentUrl.includes('/login') && 
              !currentUrl.includes('/logout') && 
              !currentUrl.includes('/externalRedirect') &&
              !currentUrl.includes('/bom-detached');
      }),
      startWith(initialShowLayout)
    );
  }

  ngOnInit(): void {
    this.renderer.listen('window', 'storage', (event) => {
      this.store.dispatch(new Storage(event.key));
    });
    
    // Track authentication state changes to detect logouts
    this.mepAuthenticateFacade.isAuthenticated$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(isAuthenticated => {
        if (!isAuthenticated && this.initialized) {
          // We'll show an info message for logout events
          this.toastService.info(
            'You have been logged out',
            'logoutStateChange',
            5000
          );
        }
      });
      
    // Set initialized flag after initial authentication check
    setTimeout(() => this.initialized = true, 1000);
    
    // Listen specifically for auth actions to show appropriate messages
    this.actions$.pipe(
      ofType(
        MepAuthenticateActionTypes.LogoutSuccess,
        MepAuthenticateActionTypes.SetToken
      ),
      takeUntil(this.unsubscribe$)
    ).subscribe((action: { type: string }) => {
      if (action.type === MepAuthenticateActionTypes.LogoutSuccess) {
        this.toastService.success(
          'You have been successfully logged out from the application',
          'logoutActionSuccess',
          5000
        );
        // No need to redirect here as the LogoutComponent will handle the navigation
      } else if (action.type === MepAuthenticateActionTypes.SetToken) {
        this.toastService.success(
          'Authentication successful! Welcome to Corsa.',
          'loginActionSuccess',
          5000
        );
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
          }
        ]);
      });

    // Initialize authentication session (login message handled by action handler above)
    this.mepAuthenticateFacade.sessionToken$
      .pipe(
        filter((token) => token !== null),
        take(1)
      )
      .subscribe((token) => {
        // Authentication session initialized
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
