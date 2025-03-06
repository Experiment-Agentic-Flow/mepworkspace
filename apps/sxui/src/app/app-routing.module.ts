import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  LogoutComponent,
  canActivateWithValidAuthentication,
} from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { canActivateWithValidSelectedCustomerRegionAndAcceptedTerms } from '@hcworkspace/shared/application/guard/data-access';
import { TopBarElements } from '@hcworkspace/shared/application/navigation/model';
import { distributorsFeatureRoutes } from '@hcworkspace/shared/content/distributor/management/feature';
import { CustomerResolverService, MepCustomerComponent } from '@hcworkspace/shared/platform/mep-license/feature';
import { RedirectComponent } from '@hcworkspace/shared/utilities/routing';
import { ordersFeatureRoutes } from '@hcworkspace/sxui/orders/feature';
import { ProjectsResolverService, projectRoutes } from '@hcworkspace/sxui/procurement-projects/feature';
import { searchFeatureRoutes } from '@hcworkspace/sxui/search/feature';
import { menuType } from './menu/menu-type';

const routes: Routes = [
  {
    path: 'externalRedirect',
    component: RedirectComponent,
    data: {
      breadcrumb: { skip: true },
      topBarElements: <TopBarElements>{
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: true,
      },
      isSidebarShown: false,
    },
  },
  {
    path: 'login',
    component: LoginComponent,
    data: {
      breadcrumb: { skip: true },
      topBarElements: <TopBarElements>{
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: true,
      },
      isSidebarShown: false,
    },
  },
  {
    path: 'login/:code',
    component: LoginComponent,
    data: {
      breadcrumb: { skip: true },
      topBarElements: <TopBarElements>{
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: true,
      },
      isSidebarShown: false,
    },
  },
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
    canActivate: [canActivateWithValidAuthentication],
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
    canActivate: [canActivateWithValidAuthentication, canActivateWithValidSelectedCustomerRegionAndAcceptedTerms],
    resolve: { ProjectsResolverService },
    data: {
      menuType: menuType.home,
      menuItemIds: ['menuProjects'],
    },
  },
  {
    path: 'orders',
    canActivate: [canActivateWithValidAuthentication, canActivateWithValidSelectedCustomerRegionAndAcceptedTerms],
    children: [...ordersFeatureRoutes],
    data: {
      menuType: menuType.home,
      menuItemIds: ['menuMyQuotesAndOrders'],
    },
  },
  {
    path: 'search',
    canActivate: [canActivateWithValidAuthentication, canActivateWithValidSelectedCustomerRegionAndAcceptedTerms],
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
    canActivate: [canActivateWithValidAuthentication, canActivateWithValidSelectedCustomerRegionAndAcceptedTerms],
    data: {
      menuType: menuType.home,
      menuItemIds: ['menuMyDistributors'],
    },
  },
  {
    path: 'region',
    canActivate: [canActivateWithValidAuthentication],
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
    canActivate: [canActivateWithValidAuthentication],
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
    canActivate: [canActivateWithValidAuthentication, canActivateWithValidSelectedCustomerRegionAndAcceptedTerms],
    loadChildren: () =>
      import('@hcworkspace/sxui/manage-contractors/feature').then((m) => m.SxuiManageContractorsFeatureModule),
    data: {
      menuType: menuType.home,
      menuItemIds: ['menuContractorManagement'],
    },
  },
  {
    path: 'jobAnalysis',
    canActivate: [canActivateWithValidAuthentication, canActivateWithValidSelectedCustomerRegionAndAcceptedTerms],
    loadChildren: () => import('@hcworkspace/sxui/job-analysis/feature').then((m) => m.SxuiJobAnalysisFeatureModule),
    data: {
      menuType: menuType.home,
      menuItemIds: ['menujobAnalysis'],
    },
  },
  {
    path: 'quotesAndOrders',
    canActivate: [canActivateWithValidAuthentication, canActivateWithValidSelectedCustomerRegionAndAcceptedTerms],
    loadChildren: () =>
      import('@hcworkspace/sxui/quotes-and-orders/feature').then((m) => m.SxuiQuotesAndOrdersFeatureModule),
    data: {
      menuType: menuType.home,
      menuItemIds: ['menuQuotesAndOrders'],
    },
  },
  {
    path: 'priceFileProcessing',
    canActivate: [canActivateWithValidAuthentication, canActivateWithValidSelectedCustomerRegionAndAcceptedTerms],
    loadChildren: () =>
      import('@hcworkspace/sxui/price-file-processing/feature').then((m) => m.SxuiPriceFileProcessingFeatureModule),
    data: {
      menuType: menuType.home,
      menuItemIds: ['menuPriceFileProcessing'],
    },
  },
  {
    path: 'settings',
    canActivate: [canActivateWithValidAuthentication, canActivateWithValidSelectedCustomerRegionAndAcceptedTerms],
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
  imports: [BrowserModule, RouterModule.forRoot(routes, {})],
  exports: [RouterModule],
})
export class AppRoutingModule {}
