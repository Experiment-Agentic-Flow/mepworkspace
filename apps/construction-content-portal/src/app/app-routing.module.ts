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
import { menuType } from './menu/menu-type';

// Routes for /customers and /region have been removed for the time being. As well as the AccesGuard for /jobManagement
// If those are needed to be brought back, those path's can be copied from SXUI's app-routing as they are a shared component.
const routes: Routes = [
  { path: 'externalRedirect', component: RedirectGuard, canActivate: [RedirectGuard] },
  { path: 'login', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: 'login/:code', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: '', redirectTo: 'jobManagement', pathMatch: 'full' },
  { path: 'customers', redirectTo: 'jobManagement', pathMatch: 'full' },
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
    path: 'jobManagement',
    canActivate: [MepAuthenticateGuard],
    loadChildren: () => import('@hcworkspace/construction-content-portal/job-management/feature').then((m) => m.ConstructionContentPortalJobManagementFeatureModule),
    data: {
      menuType: menuType.home,
      menuItemIds: ['menuJobManagement'],
    },
  },
  {
    path: 'contentTools/schemaManagement',
    canActivate: [MepAuthenticateGuard],
    loadChildren: () => import('@hcworkspace/construction-content-portal/schema-management/feature').then((m) => m.ConstructionContentPortalSchemaManagementFeatureModule),
    data: {
      menuType: menuType.home,
      menuItemIds: ['menuSchemaManagement'],
    },
  },
  {
    path: 'contentTools',
    canActivate: [MepAuthenticateGuard],
    loadChildren: () => import('@hcworkspace/construction-content-portal/content-tools/feature').then((m) => m.ConstructionContentPortalContentToolsFeatureModule),
    data: {
      menuType: menuType.home,
      menuItemIds: ['menuContentTools'],
    },
  },
  {
    path: 'contentEnhancementRequests',
    canActivate: [MepAuthenticateGuard],
    loadChildren: () => import('@hcworkspace/construction-content-portal/content-enhancement-request/feature').then((m) => m.ConstructionContentPortalContentEnhancementRequestFeatureModule),
    data: {
      menuType: menuType.home,
      menuItemIds: ['menuContentEnhancementRequests'],
    },
  },
  {
    path: 'companysettings',
    canActivate: [MepAuthenticateGuard],
    loadChildren: () =>
      import('@hcworkspace/shared/application-settings/feature').then((m) => m.SharedApplicationSettingsFeatureModule),
    data: {
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: true,
        isGainsightHidden: false,
        isUserSettingsHidden: false,
      } as TopBarElements,
      isSidebarShown: false,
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
export class AppRoutingModule {}
