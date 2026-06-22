import { inject, Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { StateService } from '@hcworkspace/shared/application/navigation/feature';
import { Menu, MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { FeatureFlagsApiService } from '@hcworkspace/shared/feature-flags/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { combineLatest, Observable, of } from 'rxjs';
import { distinctUntilChanged, filter, map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class NavigationStateService implements StateService {
  featureFlags: string[] = [];
  isAuthenticated$: Observable<boolean>;
  canSignOut$: Observable<boolean>;
  userName$: Observable<string>;
  companyName$: Observable<string>;
  menuOptions$: Observable<MenuOptions>;
  headerText$: Observable<string>;

  private readonly mepAuthenticationFacade = inject(MepAuthenticateFacade);
  private readonly navigationFacade = inject(NavigationFacade);
  private readonly featureFlagsApi = inject(FeatureFlagsApiService);
  private readonly translocoService = inject(TranslocoService);

  constructor() {
    // Combine menuType$ with feature flags data to make menu reactive
    this.menuOptions$ = combineLatest([
      this.navigationFacade.menuType$.pipe(filter((menuType) => !!menuType)),
      this.featureFlagsApi.featureFlagData$,
      this.translocoService.selectTranslateObject('menu'),
    ]).pipe(
      // Only rebuild menu when feature flags actually change (deep comparison)
      distinctUntilChanged((prev, curr) => {
        return (
          JSON.stringify(prev[1]) === JSON.stringify(curr[1]) && JSON.stringify(prev[2]) === JSON.stringify(curr[2])
        );
      }),
      map(([menuType, featureFlags, menuTranslations]) => {
        return this.defaultMenu(menuTranslations as Record<string, string>, featureFlags);
      })
    );

    this.navigationFacade.setMenuType('Home');
    this.navigationFacade.setIsSidebarShown(true);
    this.navigationFacade.setIsSidebarExpanded(true);

    this.isAuthenticated$ = this.mepAuthenticationFacade.isAuthenticated$;
    this.canSignOut$ = of(true);
    this.userName$ = this.mepAuthenticationFacade.userName$.pipe(map((userName) => userName ?? ''));
    this.companyName$ = of(''); // Replace with proper company name source when available
    this.headerText$ = of('');
  }

  private defaultMenu(menuTranslations: Record<string, string>, featureFlags: Record<string, boolean>): MenuOptions {
    const menuBottom: Menu[] = [this.settings(menuTranslations)];

    // Use "sandbox" bottom menu item to show POC (usually behind a Feature Flag)
    // Example:
    // if (this.getFeatureFlagStatus(featureFlags, 'Corsa_Sandbox')) {
    //   menuBottom.push({
    //     id: 'sandbox',
    //     text: this.getMenuLabel(menuTranslations, 'sandbox'),
    //     link: '/sandbox',
    //     icon: 'labs.svg',
    //     items: [this.viewer3d()],
    //     dataProductId: 'sandbox',
    //   });
    // }

    return {
      menuTop: [
        {
          id: 'home',
          text: this.getMenuLabel(menuTranslations, 'home'),
          link: '/home',
          icon: 'home.svg',
          items: [],
          dataProductId: 'home',
        },
        {
          id: 'projects',
          text: this.getMenuLabel(menuTranslations, 'projects'),
          link: '/projects',
          icon: 'icon-project.svg',
          items: [],
          dataProductId: 'projects',
        },
        {
          id: 'workPackages',
          text: this.getMenuLabel(menuTranslations, 'workPackages'),
          link: '/work-packages',
          icon: 'package',
          items: [],
          dataProductId: 'workPackages',
        },
        {
          id: '3dViewer',
          text: this.getMenuLabel(menuTranslations, '3Dviewer'),
          link: '/3Dviewer',
          icon: 'cube',
          items: [],
          dataProductId: '3dViewer',
        },
      ],
      menuBottom,
    };
  }

  // Example "sandbox" bottom menu item...
  // private viewer3d(): Menu {
  //   return {
  //     id: 'viewer3d',
  //     text: '3D Viewer',
  //     link: '/sandbox/viewer-3d',
  //     icon: 'cube',
  //     items: [],
  //     dataProductId: 'viewer3d',
  //   };
  // }

  private settings(menuTranslations: Record<string, string>): Menu {
    return {
      id: 'settings',
      text: this.getMenuLabel(menuTranslations, 'settings'),
      link: '/settings',
      icon: 'settings',
      items: [],
      dataProductId: 'settings',
    };
  }

  private getMenuLabel(menuTranslations: Record<string, string>, key: string): string {
    return menuTranslations?.[key] || `menu.${key}`;
  }

  logout() {
    this.mepAuthenticationFacade.logout();
  }

  getHeaderIcon() {
    return '../assets/images/corsa-icon.svg';
  }

  getFeatureFlagStatus(featureFlags: Record<string, boolean>, flagName: string): boolean {
    return Boolean(featureFlags?.[flagName]);
  }
}
