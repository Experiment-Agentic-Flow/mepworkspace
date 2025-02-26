import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { estimateCloseoutRoutes } from '@hcworkspace/hcui/closeout/feature';
import {
  AllEstimatesComponent,
  CreateEstimateResolverService,
  EstimatesComponent,
  UserResolverService,
  canActivateWithSelectedEstimate,
  canActivateWithSelectedProject,
} from '@hcworkspace/hcui/estimates/feature';
import { McaaAuthenticationComponent } from '@hcworkspace/hcui/mcaa/feature';
import { ProjectsComponent } from '@hcworkspace/hcui/projects/feature';
import { ReportsComponent, ReportsGuard } from '@hcworkspace/hcui/shared/reports/feature';
import {
  DesignationsBreadcrumbResolver,
  MainPageBreadcrumbResolver,
  QuotationBreadcrumbResolver,
} from '@hcworkspace/hcui/shared/util/breadcrumbs';
import { ManageTypicalsComponent } from '@hcworkspace/hcui/typicals/feature';
import { MepLoginAuthenticateGuard } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  LogoutComponent,
  canActivateWithValidAuthentication,
} from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { contactsFeatureRoutes } from '@hcworkspace/shared-platform-mep-contacts-feature';
import { AccessGuard, FeatureGuard } from '@hcworkspace/shared/application/guard/data-access';
import { TopBarElements } from '@hcworkspace/shared/application/navigation/model';
import { distributorsFeatureRoutes } from '@hcworkspace/shared/content/distributor/management/feature';
import { attachmentsFeatureRoutes } from '@hcworkspace/shared/estimating/attachments/feature';
import { ASSEMBLY_CATEGORIES, ROUTE_PATHS } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import {
  AssembliesComponent,
  AssemblyBuilderComponent,
  AssemblyBuilderGuard,
} from '@hcworkspace/shared/estimating/custom-assemblies/feature';
import {
  DrawingsResolver,
  TakeoffOptionsComponent,
  drawingRoutes,
} from '@hcworkspace/shared/estimating/drawings/feature';
import { AllEstimatesResolverService } from '@hcworkspace/shared/estimating/estimates/feature';
import { FavoriteListsContainerComponent } from '@hcworkspace/shared/estimating/favorite-lists/feature';
import { TrimbleContentExplorerResolver } from '@hcworkspace/shared/estimating/item-library/feature';
import { FeatureFlagGuard } from '@hcworkspace/shared/legacy/utils-common';
import {
  CustomerResolverService,
  InvalidLicenseComponent,
  MepCustomerComponent,
} from '@hcworkspace/shared/platform/mep-license/feature';
import { ProjectsResolverService } from '@hcworkspace/shared/platform/projects/feature';
import { CanDeactivateGuard, RedirectGuard } from '@hcworkspace/shared/utilities/routing';
import {
  EstimateTakeoffComponent,
  WbsNodesResolverService,
  canActivateGraphicalOrEstimateTakeoff,
  featureScopeName as estimateTakeoffScope,
} from '@hcworkspace/takeoff/estimate/feature';
import { ApierrorComponent } from './apierror/apierror.component';
import { ROUTE_PATHS as APP_ROUTE_PATHS } from './app.constants';
import { McaaUserSettingComponent } from './mcaa-user-setting/mcaa-user-setting.component';
import { menuType } from './menu/menu-type';
import { BreadcrumbRoutingResolver } from './services/breadcrumb-resolvers/breadcrumb-routing.resolver';

const appRoutes: Routes = [
  { path: 'externalRedirect', component: RedirectGuard, canActivate: [RedirectGuard] },
  { path: '', redirectTo: 'all-estimates', pathMatch: 'full' },
  {
    path: 'logout',
    component: LogoutComponent,
    data: {
      breadcrumb: { skip: true },
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      } as TopBarElements,
      isSidebarShown: false,
    },
  },
  {
    path: 'customers',
    component: MepCustomerComponent,
    canActivate: [canActivateWithValidAuthentication],
    resolve: { CustomerResolverService },
    data: {
      breadcrumb: { skip: true },
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: true,
      } as TopBarElements,
      isSidebarShown: false,
    },
  },
  { path: 'login', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  {
    path: 'eula',
    loadChildren: () =>
      import('@hcworkspace/shared/platform/terms-of-service/feature').then((m) => m.SharedTermsOfServiceFeatureModule),
    data: {
      breadcrumb: { skip: true },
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
    path: 'region',
    canActivate: [canActivateWithValidAuthentication],
    loadChildren: () =>
      import('@hcworkspace/shared/application-settings/feature').then((m) => m.SharedApplicationSettingsFeatureModule),
    data: {
      breadcrumb: { skip: true },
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
      breadcrumb: { skip: true },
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
    path: 'mcaaauthentication',
    component: McaaAuthenticationComponent,
    canActivate: [canActivateWithValidAuthentication, AccessGuard],
    data: {
      breadcrumb: { skip: true },
      menuType: menuType.home,
    },
  },
  {
    path: 'mcaareload',
    component: McaaAuthenticationComponent,
    canActivate: [canActivateWithValidAuthentication, AccessGuard],
    data: {
      breadcrumb: { skip: true },
    },
  },
  {
    path: 'apiError',
    component: ApierrorComponent,
    data: {
      breadcrumb: { skip: true },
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
    path: 'drawing-viewer',
    loadChildren: () =>
      import('@hcworkspace/shared/estimating/graphical-takeoff/feature').then((m) => m.DetachedGraphicalTakeoffModule),
    data: {
      breadcrumb: { skip: true },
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
    path: 'login/:code',
    component: MepLoginAuthenticateGuard,
    canActivate: [MepLoginAuthenticateGuard],
    data: {
      breadcrumb: { skip: true },
    },
  },
  {
    path: ':projectId/estimates',
    canActivate: [canActivateWithValidAuthentication, AccessGuard, canActivateWithSelectedProject],
    canDeactivate: [CanDeactivateGuard],
    data: {
      breadcrumb: {
        label: (breadcrumb, activatedRouteSnapshot) => {
          return activatedRouteSnapshot.data.breadcrumbData;
        },
      },
      menuType: menuType.projects,
      menuItemIds: ['menuEstimates'],
    },
    pathMatch: 'full',
    component: EstimatesComponent,
    resolve: {
      user: UserResolverService,
      breadcrumbData: MainPageBreadcrumbResolver,
    },
  },
  {
    path: ':projectId/estimates/create-estimate',
    canActivate: [canActivateWithValidAuthentication, AccessGuard, canActivateWithSelectedProject],
    data: {
      breadcrumb: {
        label: (breadcrumb, activatedRouteSnapshot) => {
          return activatedRouteSnapshot.data.breadcrumbData;
        },
      },
      menuType: menuType.projects,
      menuItemIds: ['menuEstimates'],
    },
    pathMatch: 'full',
    component: EstimatesComponent,
    resolve: {
      ProjectsResolverService,
      AllEstimatesResolverService,
      selectedProject: CreateEstimateResolverService,
      user: UserResolverService,
      breadcrumbData: MainPageBreadcrumbResolver,
    },
  },
  {
    path: 'projects',
    component: ProjectsComponent,
    pathMatch: 'full',
    canActivate: [canActivateWithValidAuthentication, AccessGuard],
    resolve: {
      ProjectsResolverService,
      user: UserResolverService,
    },
    data: {
      breadcrumb: { skip: true },
      featureFlagGuard: { name: 'TruEst_Projects', redirectTo: '', useDefaultRedirect: true },
      menuType: menuType.home,
      menuItemIds: ['menuProjects'],
    },
  },
  {
    path: 'mycontent/favorite-lists',
    component: FavoriteListsContainerComponent,
    pathMatch: 'full',
    canActivate: [canActivateWithValidAuthentication, AccessGuard],
    data: {
      breadcrumb: { skip: true },
      menuType: menuType.home,
      menuItemIds: ['menuFavorites', 'menuMycontent'],
    },
    resolve: { TrimbleContentExplorerResolver },
  },
  {
    path: 'mycontent/item-library',
    loadChildren: () =>
      import('@hcworkspace/shared/estimating/item-library/feature').then(
        (m) => m.SharedEstimatingItemLibraryFeatureModule
      ),
    canActivate: [canActivateWithValidAuthentication, AccessGuard],
    resolve: { TrimbleContentExplorerResolver },
    data: {
      breadcrumb: { skip: true },
      menuType: menuType.home,
      menuItemIds: ['menuItemLibrary', 'menuMycontent'],
    },
  },
  {
    path: 'mydistributors',
    children: [...distributorsFeatureRoutes],
    canActivate: [canActivateWithValidAuthentication, AccessGuard],
    data: {
      breadcrumb: { skip: true },
      distributorGuard: {
        redirectTo: '',
        useDefaultRedirect: true,
      },
      menuType: menuType.home,
      menuItemIds: ['menuMyDistributors'],
    },
  },
  {
    path: 'favorites',
    redirectTo: 'mycontent/favorites',
    pathMatch: 'full',
    data: {
      breadcrumb: { skip: true },
      menuItemIds: ['menuEstimateTakeoff'],
    },
  },
  {
    path: ROUTE_PATHS.DESIGNATIONS,
    canActivate: [canActivateWithValidAuthentication, AccessGuard, canActivateWithSelectedEstimate, FeatureFlagGuard],
    component: AssembliesComponent,
    data: {
      breadcrumb: {
        label: (breadcrumb, activatedRouteSnapshot) => {
          return activatedRouteSnapshot.data.breadcrumbData;
        },
      },
      estimatesGuard: { redirectTo: APP_ROUTE_PATHS.HOME_PAGE },
      menuType: menuType.estimates,
      menuItemIds: ['menuDesignations'],
      assemblyCategory: ASSEMBLY_CATEGORIES.DESIGNATION,
      featureFlagGuard: {
        name: 'TruEst_Designations',
        redirectTo: '',
        useDefaultRedirect: false,
      },
    },
    resolve: {
      breadcrumbData: DesignationsBreadcrumbResolver,
      TrimbleContentExplorerResolver,
    },
  },
  {
    path: ROUTE_PATHS.DESIGNATION_BUILDER,
    canActivate: [canActivateWithValidAuthentication, AccessGuard, AssemblyBuilderGuard, FeatureFlagGuard],
    canDeactivate: [CanDeactivateGuard],
    component: AssemblyBuilderComponent,
    data: {
      breadcrumb: { skip: true },
      estimatesGuard: { redirectTo: APP_ROUTE_PATHS.HOME_PAGE },
      menuType: menuType.estimates,
      menuItemIds: ['menuDesignations'],
      assemblyBuilderGuard: { redirectTo: ROUTE_PATHS.DESIGNATIONS },
      featureFlagGuard: {
        name: 'TruEst_Designations',
        redirectTo: '',
        useDefaultRedirect: false,
      },
      assemblyCategory: ASSEMBLY_CATEGORIES.DESIGNATION,
    },
  },
  {
    path: ROUTE_PATHS.ASSEMBLIES,
    canActivate: [canActivateWithValidAuthentication, AccessGuard, FeatureGuard],
    component: AssembliesComponent,
    data: {
      breadcrumb: { skip: true },
      menuType: menuType.home,
      menuItemIds: ['menuAssemblies', 'menuMycontent'],
      featureGuard: { name: 'FEA-MEP-CRAFTTABLE', redirectTo: 'mycontent/item-library', useDefaultRedirect: false },
      assemblyCategory: ASSEMBLY_CATEGORIES.ASSEMBLY,
    },
    resolve: { TrimbleContentExplorerResolver },
  },
  {
    path: ROUTE_PATHS.ASSEMBLY_BUILDER,
    canActivate: [canActivateWithValidAuthentication, AccessGuard, AssemblyBuilderGuard, FeatureGuard],
    canDeactivate: [CanDeactivateGuard],
    component: AssemblyBuilderComponent,
    data: {
      breadcrumb: { skip: true },
      menuType: menuType.home,
      menuItemIds: ['menuAssemblies', 'menuMycontent'],
      assemblyBuilderGuard: { redirectTo: ROUTE_PATHS.ASSEMBLIES },
      featureGuard: { name: 'FEA-MEP-CRAFTTABLE', redirectTo: 'mycontent/item-library', useDefaultRedirect: false },
      assemblyCategory: ASSEMBLY_CATEGORIES.ASSEMBLY,
    },
  },
  {
    path: 'takeoff-typicals',
    component: ManageTypicalsComponent,
    outlet: 'aux',
  },
  {
    path: 'estimate-takeoff',
    component: EstimateTakeoffComponent,
    canActivate: [
      canActivateWithSelectedEstimate,
      canActivateGraphicalOrEstimateTakeoff,
      canActivateWithValidAuthentication,
      AccessGuard,
    ],
    data: {
      breadcrumb: {
        label: (breadcrumb, activatedRouteSnapshot) => {
          return activatedRouteSnapshot.data.breadcrumbData;
        },
      },
      breadcrumbScopeName: estimateTakeoffScope,
      routeTranslationKey: 'takeoff',
      estimatesGuard: { redirectTo: APP_ROUTE_PATHS.HOME_PAGE },
      estimateV2Guard: {
        routeEstimateTakeoff: 'estimate-takeoff',
        routeGraphicalTakeoff: 'graphical-takeoff',
      },
      menuType: menuType.estimates,
    },
    resolve: {
      WbsNodesResolverService,
      breadcrumbData: BreadcrumbRoutingResolver,
      TrimbleContentExplorerResolver,
    },
  },
  {
    path: 'graphical-takeoff',
    loadChildren: () =>
      import('@hcworkspace/takeoff/graphical/feature').then((m) => m.HcuiTakeoffGraphicalFeatureModule),
    canActivate: [
      canActivateWithSelectedEstimate,
      canActivateGraphicalOrEstimateTakeoff,
      canActivateWithValidAuthentication,
      AccessGuard,
    ],
    data: {
      breadcrumb: {
        label: (breadcrumb, activatedRouteSnapshot) => {
          return activatedRouteSnapshot.data.breadcrumbData;
        },
      },
      breadcrumbScopeName: estimateTakeoffScope,
      routeTranslationKey: 'takeoff',
      estimatesGuard: { redirectTo: APP_ROUTE_PATHS.HOME_PAGE },
      estimateV2Guard: {
        routeEstimateTakeoff: 'estimate-takeoff',
        routeGraphicalTakeoff: 'graphical-takeoff',
      },
      menuType: menuType.estimates,
      menuItemIds: ['menuGraphicalTakeoff'],
    },
    resolve: {
      WbsNodesResolverService,
      breadcrumbData: BreadcrumbRoutingResolver,
      TrimbleContentExplorerResolver,
    },
  },
  {
    path: 'split-window-takeoff',
    loadChildren: () =>
      import('@hcworkspace/hcui/takeoff/split-window/feature').then((m) => m.HcuiTakeoffSplitWindowFeatureModule),
    canActivate: [canActivateWithValidAuthentication, AccessGuard],
    data: {
      breadcrumb: {
        label: (breadcrumb, activatedRouteSnapshot) => {
          return activatedRouteSnapshot.data.breadcrumbData;
        },
      },
      breadcrumbScopeName: estimateTakeoffScope,
      routeTranslationKey: 'takeoff',
      estimatesGuard: { redirectTo: APP_ROUTE_PATHS.HOME_PAGE },
      estimateV2Guard: {
        routeEstimateTakeoff: 'estimate-takeoff',
        routeGraphicalTakeoff: 'graphical-takeoff',
      },
      menuType: menuType.estimates,
      menuItemIds: ['menuGraphicalTakeoff'],
    },
    resolve: {
      WbsNodesResolverService,
      breadcrumbData: BreadcrumbRoutingResolver,
    },
  },
  {
    path: 'primary-drawing',
    loadChildren: () =>
      import('@hcworkspace/hcui/takeoff/split-window/feature').then((m) => m.HcuiTakeoffSplitDrawingFeatureModule),
    canActivate: [canActivateWithValidAuthentication, AccessGuard],
    data: {
      breadcrumb: { skip: true },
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
    path: 'summary',
    loadChildren: () =>
      import('@hcworkspace/hcui/takeoff/summary/feature').then((m) => m.HcuiTakeoffSummaryFeatureModule),
    canActivate: [canActivateWithValidAuthentication, AccessGuard, canActivateWithSelectedEstimate],
    data: {
      //the breadcrumbs are added on the child routes
      breadcrumb: { skip: true },
      estimatesGuard: { redirectTo: APP_ROUTE_PATHS.HOME_PAGE },
      menuType: menuType.estimates,
      menuItemIds: ['menuSummary'],
    },
    resolve: {
      breadcrumbData: BreadcrumbRoutingResolver,
    },
  },
  {
    path: 'drawings',
    children: [...drawingRoutes],
    canActivate: [canActivateWithValidAuthentication, AccessGuard, canActivateWithSelectedEstimate],
    resolve: [DrawingsResolver],
    data: {
      breadcrumb: { skip: true },
      estimatesGuard: { redirectTo: APP_ROUTE_PATHS.HOME_PAGE },
      menuType: menuType.estimates,
      menuItemIds: ['menuDrawings'],
    },
  },
  {
    path: 'takeoff-options',
    component: TakeoffOptionsComponent,
    canActivate: [canActivateWithValidAuthentication, AccessGuard, canActivateWithSelectedEstimate],
    data: {
      breadcrumb: { skip: true },
      estimatesGuard: { redirectTo: APP_ROUTE_PATHS.HOME_PAGE },
      menuType: menuType.estimates,
    },
  },
  {
    path: 'estimate-closeout',
    children: estimateCloseoutRoutes(menuType),
    canActivate: [canActivateWithValidAuthentication, AccessGuard, canActivateWithSelectedEstimate],
    data: {
      breadcrumb: { skip: true },
      estimatesGuard: { redirectTo: APP_ROUTE_PATHS.HOME_PAGE },
      menuType: menuType.estimates,
    },
  },
  {
    path: 'invalidLicense',
    component: InvalidLicenseComponent,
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
    path: 'contacts',
    children: [...contactsFeatureRoutes],
    canActivate: [canActivateWithValidAuthentication, AccessGuard],
    data: {
      breadcrumb: { skip: true },
      menuType: menuType.home,
      menuItemIds: ['menuContacts'],
    },
  },
  {
    path: 'settings',
    loadChildren: () =>
      import('@hcworkspace/shared/estimating/graphical-takeoff-settings-feature').then(
        (m) => m.SharedGraphicalTakeoffSettingsFeatureModule
      ),
    data: {
      breadcrumb: { skip: true },
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: true,
        isGainsightHidden: false,
        isUserSettingsHidden: false,
      } as TopBarElements,
      isSidebarShown: false,
    },
    canActivate: [canActivateWithValidAuthentication, AccessGuard],
  },
  {
    path: 'attachments',
    children: [...attachmentsFeatureRoutes],
    pathMatch: 'full',
    canActivate: [canActivateWithValidAuthentication, AccessGuard, canActivateWithSelectedProject],
    data: {
      breadcrumb: { skip: true },
      menuType: menuType.projects,
      menuItemIds: ['menuDocumentManager'],
    },
  },
  {
    path: '',
    component: McaaUserSettingComponent,
    outlet: 'mep-user-settings-menu-custom-content',
  },
  {
    path: 'all-estimates',
    component: AllEstimatesComponent,
    canActivate: [canActivateWithValidAuthentication, AccessGuard],
    canDeactivate: [CanDeactivateGuard],
    resolve: { ProjectsResolverService, AllEstimatesResolverService, user: UserResolverService },
    data: {
      breadcrumb: { skip: true },
      menuType: menuType.home,
      menuItemIds: ['menuAllEstimates'],
    },
  },
  {
    path: 'mycontent/companywbs',
    loadChildren: () => import('@hcworkspace/hcui/wbs/feature').then((mod) => mod.companyWbsRoutes),
    data: {
      breadcrumb: { skip: true },
    },
  },
  {
    path: 'estimatewbs',
    loadChildren: () => import('@hcworkspace/hcui/wbs/feature').then((mod) => mod.estimateWbsRoutes),
    data: {
      breadcrumb: { skip: true },
    },
  },
  {
    path: 'quotation',
    component: ReportsComponent,
    canActivate: [canActivateWithValidAuthentication, AccessGuard, FeatureFlagGuard, ReportsGuard],
    data: {
      featureFlagGuard: {
        name: 'TruEst_DEV_QuotationbyAreaReport',
        redirectTo: '',
        useDefaultRedirect: false,
      },
      reportsGuard: { redirectTo: 'estimate-closeout/final-pricing' },
      menuType: 'Estimates',
      breadcrumb: {
        label: (_, activatedRouteSnapshot) => {
          return activatedRouteSnapshot.data.breadcrumbData;
        },
      },
    },
    resolve: { breadcrumbData: QuotationBreadcrumbResolver },
  },
];

@NgModule({
  providers: [RedirectGuard],
  declarations: [RedirectGuard],
  imports: [
    RouterModule.forRoot(appRoutes, {
      scrollPositionRestoration: 'enabled',
      bindToComponentInputs: true,
    }),
  ],
  exports: [RouterModule],
})
export class AppRoutingModule {}
