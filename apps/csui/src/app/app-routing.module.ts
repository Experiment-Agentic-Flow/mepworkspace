import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule, Routes } from '@angular/router';
import {
  MepAuthenticateGuard,
  MepLoginAuthenticateGuard,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LogoutComponent } from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { TopBarElements } from '@hcworkspace/shared/application/navigation/model';
import { RedirectGuard } from '@hcworkspace/shared/utilities/routing';
import { AccessGuard } from '@hcworkspace/shared/application/guard/data-access';
import { FeatureFlagGuard } from '@hcworkspace/shared/legacy/utils-common';
import { CustomerResolverService, MepCustomerComponent } from '@hcworkspace/shared/platform/mep-license/feature';
import {
  MaterialsComponent,
  HvacProjectsComponent,
  ShellComponent,
  UnderConstructionComponent, 
  StandardsComponent,
} from '@hcworkspace/shared/hvac/standards/feature';
import { UserSettingsComponent } from '@hcworkspace/shared/hvac/hvac-settings/feature';
import { menuType } from './menu/menu-type';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { ProjectsResolverService } from '@hcworkspace/shared/platform/projects/feature';
import { CorrectProjectIdGuard } from '@hcworkspace/shared/hvac/standards/data-access';
import { ShopGuard } from '@hcworkspace/shared/hvac/standards/data-access';

const routes: Routes = [
  { path: 'externalRedirect', component: RedirectGuard, canActivate: [RedirectGuard] },
  { path: 'login', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: 'login/:code', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  {
    path: '',
    component: ShellComponent,
    canActivate: [MepAuthenticateGuard, AccessGuard, FeatureFlagGuard],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      } as TopBarElements,
      featureFlagGuard: { name: 'CSUI_ShowSiteUnderConstruction', redirectTo: 'underconstruction', useDefaultRedirect: false },
      menuType: menuType.home,
      //menuItemIds: ['menuCompanyHVAC'], The menu item ids is disabled since the user cannot navigate from the menu to the home page (since parent items cannot be navigated to)
    },
  },
  {
    path: 'materials',
    component: MaterialsComponent,
    canActivate: [MepAuthenticateGuard, AccessGuard, FeatureFlagGuard, ShopGuard],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      } as TopBarElements,
      featureFlagGuard: { name: 'CSUI_ShowSiteUnderConstruction', redirectTo: 'underconstruction', useDefaultRedirect: false },
      menuType: menuType.home,
      menuItemIds: ['menuMaterials'],
    },
  },
  {
    path: 'standards',
    component: StandardsComponent,
    canActivate: [MepAuthenticateGuard, AccessGuard, FeatureFlagGuard, ShopGuard],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      } as TopBarElements,
      featureFlagGuard: { name: 'CSUI_ShowSiteUnderConstruction', redirectTo: 'underconstruction', useDefaultRedirect: false },
      menuType: menuType.home,
      menuItemIds: ['menuStandards'],
    },
  },
  {
    path: 'projects',
    component: HvacProjectsComponent,
    canActivate: [MepAuthenticateGuard, AccessGuard, FeatureFlagGuard, ShopGuard],
    resolve: { data: ProjectsResolverService },
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      } as TopBarElements,
      featureFlagGuard: { name: 'CSUI_ShowSiteUnderConstruction', redirectTo: 'underconstruction', useDefaultRedirect: false },
      menuType: menuType.home,
      menuItemIds: ['menuProjects'],
    },
  },
  {
    path: 'projects/:projectId/standards',
    component: StandardsComponent,
    canActivate: [MepAuthenticateGuard, AccessGuard, FeatureFlagGuard, ShopGuard,CorrectProjectIdGuard ],
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      } as TopBarElements,
      featureFlagGuard: { name: 'CSUI_ShowSiteUnderConstruction', redirectTo: 'underconstruction', useDefaultRedirect: false },
      menuType: menuType.home,
      menuItemIds: ['menuProjects'],
    },
  },
  {
    path: 'underconstruction',
    component: UnderConstructionComponent,
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      } as TopBarElements,
      isSidebarShown: false,
    },
  },
  {
    path: 'logout',
    component: LogoutComponent,
    data: {
      topBarElements: {
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      } as TopBarElements,
      isSidebarShown: false,
    },
  },
  {
    path: 'eula',
    loadChildren: () =>
      import('@hcworkspace/shared/platform/terms-of-service/feature').then((m) => m.SharedTermsOfServiceFeatureModule),
    data: {
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: true,
      } as TopBarElements,
      isSidebarShown: false,
    },
  },
  {
    path: 'customers',
    canActivate: [MepAuthenticateGuard],
    component: MepCustomerComponent,
    data: {
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: true,
      } as TopBarElements,
      isSidebarShown: false,
    },
    resolve: { CustomerResolverService },
  },
  {
    path: 'region',
    canActivate: [MepAuthenticateGuard],
    loadChildren: () =>
      import('@hcworkspace/shared/application-settings/feature').then((m) => m.SharedApplicationSettingsFeatureModule),
    data: {
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      } as TopBarElements,
      isSidebarShown: false,
      regionAndIndustries: {
        isIndustrySelectionEnabled: false,
        preSelectedIndustries: [
          DiscriminatorIndustry.HVAC,
        ]
      }
    },
  },
  {
    path: 'usersettings',
    canActivate: [MepAuthenticateGuard, FeatureFlagGuard],
    component: UserSettingsComponent,
    data: {
      topBarElements: {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: true,
      } as TopBarElements,
      isSidebarShown: false,
      featureFlagGuard: { name: 'CSUI_ShowSiteUnderConstruction', redirectTo: 'underconstruction', useDefaultRedirect: false },
    },
  },
  {
    path: 'apiError',
    loadChildren: () =>
      import('@hcworkspace/shared/application/error/feature').then((m) => m.SharedApplicationErrorFeatureModule),
    data: {
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      } as TopBarElements,
      isSidebarShown: false,
    },
  },
];

@NgModule({
  providers: [RedirectGuard],
  declarations: [RedirectGuard],
  imports: [BrowserModule, RouterModule.forRoot(routes, { relativeLinkResolution: 'legacy' })],
  exports: [RouterModule],
})
export class AppRoutingModule { }
