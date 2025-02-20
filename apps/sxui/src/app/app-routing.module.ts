import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule, Routes } from '@angular/router';
import {
  mepAuthenticateGuard,
  MepLoginAuthenticateGuard,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LogoutComponent } from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { AccessGuard } from '@hcworkspace/shared/application/guard/data-access';
import { distributorsFeatureRoutes } from '@hcworkspace/shared/content/distributor/management/feature';
import { CustomerResolverService, MepCustomerComponent } from '@hcworkspace/shared/platform/mep-license/feature';
import { TopBarElements } from '@hcworkspace/shared/application/navigation/model';
import { RedirectGuard } from '@hcworkspace/shared/utilities/routing';
import { ProjectsResolverService, projectRoutes } from '@hcworkspace/sxui/procurement-projects/feature';
import { menuType } from './menu/menu-type';
import { searchFeatureRoutes } from '@hcworkspace/sxui/search/feature';
import { ordersFeatureRoutes } from '@hcworkspace/sxui/orders/feature';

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
    canActivate: [mepAuthenticateGuard],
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
    children: [...projectRoutes],
    canActivate: [mepAuthenticateGuard, AccessGuard],
    resolve: { ProjectsResolverService },
    data: {
      menuType: menuType.home,
      menuItemIds: ['menuProjects'],
    },
  },
  {
    path: 'orders',
    canActivate: [mepAuthenticateGuard, AccessGuard],
    children: [...ordersFeatureRoutes],
    data: {
      menuType: menuType.home,
      menuItemIds: ['menuMyQuotesAndOrders'],
    },
  },
  {
    path: 'search',
    canActivate: [mepAuthenticateGuard, AccessGuard],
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
    canActivate: [mepAuthenticateGuard, AccessGuard],
    data: {
      menuType: menuType.home,
      menuItemIds: ['menuMyDistributors'],
    },
  },
  {
    path: 'region',
    canActivate: [mepAuthenticateGuard],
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
    canActivate: [mepAuthenticateGuard],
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
    canActivate: [mepAuthenticateGuard, AccessGuard],
    loadChildren: () =>
      import('@hcworkspace/sxui/manage-contractors/feature').then((m) => m.SxuiManageContractorsFeatureModule),
    data: {
      menuType: menuType.home,
      menuItemIds: ['menuContractorManagement'],
    },
  },
  {
    path: 'jobAnalysis',
    canActivate: [mepAuthenticateGuard, AccessGuard],
    loadChildren: () => import('@hcworkspace/sxui/job-analysis/feature').then((m) => m.SxuiJobAnalysisFeatureModule),
    data: {
      menuType: menuType.home,
      menuItemIds: ['menujobAnalysis'],
    },
  },
  {
    path: 'quotesAndOrders',
    canActivate: [mepAuthenticateGuard, AccessGuard],
    loadChildren: () =>
      import('@hcworkspace/sxui/quotes-and-orders/feature').then((m) => m.SxuiQuotesAndOrdersFeatureModule),
    data: {
      menuType: menuType.home,
      menuItemIds: ['menuQuotesAndOrders'],
    },
  },
  {
    path: 'priceFileProcessing',
    canActivate: [mepAuthenticateGuard, AccessGuard],
    loadChildren: () =>
      import('@hcworkspace/sxui/price-file-processing/feature').then((m) => m.SxuiPriceFileProcessingFeatureModule),
    data: {
      menuType: menuType.home,
      menuItemIds: ['menuPriceFileProcessing'],
    },
  },
  {
    path: 'settings',
    canActivate: [mepAuthenticateGuard, AccessGuard],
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
