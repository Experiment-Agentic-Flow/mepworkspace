import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule, Routes } from '@angular/router';
import {
  MepAuthenticateGuard,
  MepLoginAuthenticateGuard,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LogoutComponent } from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { AccessGuard } from '@hcworkspace/shared/application/guard/data-access';
import { distributorsFeatureRoutes } from '@hcworkspace/shared/content/distributor/management/feature';
import { CustomerResolverService, MepCustomerComponent } from '@hcworkspace/shared/platform/mep-license/feature';
import { TopBarElements } from '@hcworkspace/shared/application/navigation/model';
import { RedirectGuard } from '@hcworkspace/shared/utilities/routing';
import { ProjectsResolverService } from '@hcworkspace/sxui/procurement-projects/feature';
import { menuType } from './menu/menu-type';
import { searchFeatureRoutes } from '@hcworkspace/sxui/search/feature';

const routes: Routes = [
  { path: 'externalRedirect', component: RedirectGuard, canActivate: [RedirectGuard] },
  { path: 'login', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: 'login/:code', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: '', redirectTo: 'projects', pathMatch: 'full' },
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
    path: 'projects',
    loadChildren: () =>
      import('@hcworkspace/sxui/procurement-projects/feature').then((m) => m.SxuiProcurementProjectsFeatureModule),
    canActivate: [MepAuthenticateGuard, AccessGuard],
    resolve: { ProjectsResolverService },
    data: {
      menuType: menuType.home,
      menuItemIds: ['menuProjects'],
    },
  },
  {
    path: 'boms',
    loadChildren: () =>
      import('@hcworkspace/sxui/procurement-projects/feature').then((m) => m.SxuiProcurementProjectsFeatureModule),
    canActivate: [MepAuthenticateGuard, AccessGuard],
    resolve: { ProjectsResolverService },
    data: {
      menuType: menuType.home,
      menuItemIds: ['myBoms'],
    },
  },
  {
    path: 'orders',
    canActivate: [MepAuthenticateGuard, AccessGuard],
    loadChildren: () => import('@hcworkspace/sxui/orders/feature').then((m) => m.SxuiOrdersFeatureModule),
    data: {
      menuType: menuType.home,
      menuItemIds: ['menuMyQuotesAndOrders'],
    },
  },
   {
    path: 'search',
    canActivate: [MepAuthenticateGuard, AccessGuard],
    children: [...searchFeatureRoutes],
    data: {
      menuType: menuType.home,
      menuItemIds: ['menuSearch'],
    },
  },
  {
    path: 'pricing',
    loadChildren: () =>
      import('@hcworkspace/shared/content/distributor/pricing/feature').then(
        (m) => m.SharedContentDistributorPricingFeatureModule
      ),
    data: {
      menuType: menuType.home,
      menuItemIds: ['menuProjects'],
    },
  },
  {
    path: 'mydistributors',
    children: [...distributorsFeatureRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard],
    data: {
      menuType: menuType.home,
      menuItemIds: ['menuMyDistributors'],
    },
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
    path: 'managecontractors',
    canActivate: [MepAuthenticateGuard, AccessGuard],
    loadChildren: () => import('@hcworkspace/sxui/manage-contractors/feature').then((m) => m.SxuiManageContractorsFeatureModule),
    data: {
      menuType: menuType.home,
      menuItemIds: ['menuContractorManagement'],
    },
  },
  {
    path: 'jobAnalysis',
    canActivate: [MepAuthenticateGuard, AccessGuard],
    loadChildren: () => import('@hcworkspace/sxui/job-analysis/feature').then((m) => m.SxuiJobAnalysisFeatureModule),
    data: {
      menuType: menuType.home,
      menuItemIds: ['menujobAnalysis'],
    },
  },
  {
    path: 'quotesAndOrders',
    canActivate: [MepAuthenticateGuard, AccessGuard],
    loadChildren: () => import('@hcworkspace/sxui/quotes-and-orders/feature').then((m) => m.SxuiQuotesAndOrdersFeatureModule),
    data: {
      menuType: menuType.home,
      menuItemIds: ['menuQuotesAndOrders'],
    },
  },
  {
    path: 'priceFileProcessing',
    canActivate: [MepAuthenticateGuard, AccessGuard],
    loadChildren: () => import('@hcworkspace/sxui/price-file-processing/feature').then((m) => m.SxuiPriceFileProcessingFeatureModule),
    data: {
      menuType: menuType.home,
      menuItemIds: ['menuPriceFileProcessing'],
    },
  },
  {
    path: 'settings',
    canActivate: [MepAuthenticateGuard, AccessGuard],
    loadChildren: () => import('@hcworkspace/sxui/settings/feature').then((m) => m.SxuiSettingsFeatureModule),
    data: {
      menuType: menuType.home,
      menuItemIds: ['menuSettings'],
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
  imports: [BrowserModule, RouterModule.forRoot(routes, {})],
  exports: [RouterModule],
})
export class AppRoutingModule {}
