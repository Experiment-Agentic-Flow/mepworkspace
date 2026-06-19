import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import {
  BidBreakdownDefinitionsComponent,
  BidBreakdownComponent,
  bidBreakdownBreadcrumbResolver,
  BidBreakdownCalculationReadyGuard,
  BidBreakdownViewGuard,
  BID_BREAKDOWN_ROUTE_PATHS,
} from '@hcworkspace/hcui/bid-breakdowns/feature';
import { estimateCloseoutRoutes, QuotationReportsGuard } from '@hcworkspace/hcui/closeout/feature';
import {
  AllEstimatesBreadcrumbResolver,
  AllEstimatesComponent,
  CreateEstimateResolverService,
  EstimatesComponent,
  UserResolverService,
  canActivateWithSelectedEstimate,
  canActivateWithSelectedProject,
} from '@hcworkspace/hcui/estimates/feature';
import { McaaAuthenticationComponent } from '@hcworkspace/hcui/mcaa/feature';
import { ProjectsBreadcrumbResolver, ProjectsComponent } from '@hcworkspace/hcui/projects/feature';
import { ReportsComponent } from '@hcworkspace/hcui/shared/reports/feature';
import { ReportEmbedSetupService } from '@hcworkspace/hcui/shared/reports/data-access';
import { QuotationReportSetupService } from '@hcworkspace/hcui/closeout/data-access';
import {
  DesignationsBreadcrumbResolver,
  MainPageBreadcrumbResolver,
  QuotationBreadcrumbResolver,
} from '@hcworkspace/hcui/shared/util/breadcrumbs';
import { ManageTypicalsComponent } from '@hcworkspace/hcui/takeoff/typicals/feature';
import {
  LoginComponent,
  LogoutComponent,
  canActivateWithValidAuthentication,
} from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { ContactsBreadcrumbResolver, contactsFeatureRoutes } from '@hcworkspace/shared-platform-mep-contacts-feature';
import {
  canActivateWithFeature,
  canActivateWithValidSelectedCustomerRegionAndAcceptedTerms,
} from '@hcworkspace/shared/application/guard/feature';
import { TopBarElements } from '@hcworkspace/shared/application/navigation/model';
import {
  MyDistributorsBreadcrumbResolver,
  distributorsFeatureRoutes,
} from '@hcworkspace/shared/content/distributor/management/feature';
import { attachmentsFeatureRoutes } from '@hcworkspace/shared/estimating/attachments/feature';
import { ROUTE_PATHS } from '@hcworkspace/shared/estimating/content/assembly-library/data-access';
import {
  AssembliesComponent,
  AssemblyBuilderComponent,
  canActivateAssemblyBuilder,
} from '@hcworkspace/shared/estimating/content/assembly-library/feature';
import {
  FavoriteListsBreadcrumbResolver,
  FavoriteListsContainerComponent,
} from '@hcworkspace/shared/estimating/content/favorites/feature';
import {
  ItemLibraryBreadcrumbResolver,
  TrimbleContentExplorerResolver,
} from '@hcworkspace/shared/estimating/content/item-library/feature';
import {
  TakeoffOptionsComponent,
  drawingRoutes,
  drawingsResolver,
} from '@hcworkspace/shared/estimating/drawings/feature';
import {
  AllEstimatesResolverService,
  EstimateLandingPageComponent,
} from '@hcworkspace/shared/estimating/estimates/feature';
import { canActivateWithFeatureFlag } from '@hcworkspace/shared/legacy/utils-common';
import {
  CustomerResolverService,
  InvalidLicenseComponent,
  MepCustomerComponent,
} from '@hcworkspace/shared/platform/mep-license/feature';
import { ProjectsResolverService } from '@hcworkspace/shared/platform/projects/feature';
import { RedirectComponent, canDeactivate } from '@hcworkspace/shared/utilities/routing';
import {
  EstimateTakeoffComponent,
  canActivateGraphicalOrEstimateTakeoff,
  featureScopeName as estimateTakeoffScope,
} from '@hcworkspace/takeoff/estimate/feature';
import { ROUTE_PATHS as APP_ROUTE_PATHS } from './app.constants';
import { McaaUserSettingComponent } from './mcaa-user-setting/mcaa-user-setting.component';
import { menuType } from './menu/menu-type';
import { BreadcrumbRoutingResolver } from './services/breadcrumb-resolvers/breadcrumb-routing.resolver';
import { WbsNodesLazyResolver } from './services/wbs-nodes-lazy-resolver';
import { BidBreakdownReportSetupService } from '@hcworkspace/hcui/bid-breakdowns/data-access';

export const appRoutes: Routes = [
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
    canActivate: [canActivateWithValidAuthentication, canActivateWithValidSelectedCustomerRegionAndAcceptedTerms],
    data: {
      breadcrumb: { skip: true },
      menuType: menuType.home,
    },
  },
  {
    path: 'mcaareload',
    component: McaaAuthenticationComponent,
    canActivate: [canActivateWithValidAuthentication, canActivateWithValidSelectedCustomerRegionAndAcceptedTerms],
    data: {
      breadcrumb: { skip: true },
    },
  },
  {
    path: 'apiError',
    loadChildren: () =>
      import('@hcworkspace/shared/application/error/feature').then((m) => m.SharedApplicationErrorFeatureModule),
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
    path: ':projectId/estimates',
    canActivate: [
      canActivateWithValidAuthentication,
      canActivateWithValidSelectedCustomerRegionAndAcceptedTerms,
      canActivateWithSelectedProject,
    ],
    canDeactivate: [canDeactivate],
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
      AllEstimatesResolverService,
      user: UserResolverService,
      breadcrumbData: MainPageBreadcrumbResolver,
    },
  },
  {
    path: ':projectId/estimates/create-estimate',
    canActivate: [
      canActivateWithValidAuthentication,
      canActivateWithValidSelectedCustomerRegionAndAcceptedTerms,
      canActivateWithSelectedProject,
    ],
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
    canActivate: [canActivateWithValidAuthentication, canActivateWithValidSelectedCustomerRegionAndAcceptedTerms],
    resolve: {
      ProjectsResolverService,
      user: UserResolverService,
      breadcrumbData: ProjectsBreadcrumbResolver,
    },
    data: {
      breadcrumb: {
        showBreadcrumb: true,
        label: (breadcrumb, activatedRouteSnapshot) => {
          return activatedRouteSnapshot.data.breadcrumbData;
        },
      },
      featureFlagGuard: { name: 'TruEst_Projects', redirectTo: '', useDefaultRedirect: true },
      menuType: menuType.home,
      menuItemIds: ['menuProjects'],
    },
  },
  {
    path: 'mycontent/favorite-lists',
    component: FavoriteListsContainerComponent,
    pathMatch: 'full',
    canActivate: [canActivateWithValidAuthentication, canActivateWithValidSelectedCustomerRegionAndAcceptedTerms],
    data: {
      breadcrumb: {
        label: (breadcrumb, activatedRouteSnapshot) => activatedRouteSnapshot.data.breadcrumbData,
      },
      menuType: menuType.home,
      menuItemIds: ['menuFavorites', 'menuMycontent'],
    },
    resolve: {
      breadcrumbData: FavoriteListsBreadcrumbResolver,
      TrimbleContentExplorerResolver,
    },
  },
  {
    path: 'mycontent/item-library',
    loadChildren: () =>
      import('@hcworkspace/shared/estimating/content/item-library/feature').then(
        (m) => m.SharedEstimatingItemLibraryFeatureModule
      ),
    canActivate: [canActivateWithValidAuthentication, canActivateWithValidSelectedCustomerRegionAndAcceptedTerms],
    data: {
      breadcrumb: {
        label: (breadcrumb, activatedRouteSnapshot) => activatedRouteSnapshot.data.breadcrumbData,
      },
      menuType: menuType.home,
      menuItemIds: ['menuItemLibrary', 'menuMycontent'],
    },
    resolve: {
      breadcrumbData: ItemLibraryBreadcrumbResolver,
      TrimbleContentExplorerResolver,
    },
  },
  {
    path: 'mydistributors',
    children: [...distributorsFeatureRoutes],
    canActivate: [canActivateWithValidAuthentication, canActivateWithValidSelectedCustomerRegionAndAcceptedTerms],
    runGuardsAndResolvers: 'always',
    data: {
      breadcrumb: {
        label: (breadcrumb, activatedRouteSnapshot) => activatedRouteSnapshot.data.breadcrumbData,
      },
      showBreadcrumb: true,
      distributorGuard: {
        redirectTo: '',
        useDefaultRedirect: true,
      },
      menuType: menuType.home,
      menuItemIds: ['menuMyDistributors'],
    },
    resolve: {
      breadcrumbData: MyDistributorsBreadcrumbResolver,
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
    canActivate: [
      canActivateWithValidAuthentication,
      canActivateWithValidSelectedCustomerRegionAndAcceptedTerms,
      canActivateWithSelectedEstimate,
      canActivateWithFeatureFlag,
    ],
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
      assemblyCategory: AssemblyCategory.Designation,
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
    canActivate: [
      canActivateWithValidAuthentication,
      canActivateWithValidSelectedCustomerRegionAndAcceptedTerms,
      canActivateAssemblyBuilder,
      canActivateWithFeatureFlag,
    ],
    canDeactivate: [canDeactivate],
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
      assemblyCategory: AssemblyCategory.Designation,
    },
  },
  {
    path: ROUTE_PATHS.ASSEMBLIES,
    canActivate: [
      canActivateWithValidAuthentication,
      canActivateWithValidSelectedCustomerRegionAndAcceptedTerms,
      canActivateWithFeature,
    ],
    component: AssembliesComponent,
    data: {
      breadcrumb: { skip: true },
      menuType: menuType.home,
      menuItemIds: ['menuAssemblies', 'menuMycontent'],
      featureGuard: { name: 'FEA-MEP-CRAFTTABLE', redirectTo: 'mycontent/item-library', useDefaultRedirect: false },
      assemblyCategory: AssemblyCategory.Assembly,
    },
    resolve: { TrimbleContentExplorerResolver },
  },
  {
    path: ROUTE_PATHS.ASSEMBLY_BUILDER,
    canActivate: [
      canActivateWithValidAuthentication,
      canActivateWithValidSelectedCustomerRegionAndAcceptedTerms,
      canActivateAssemblyBuilder,
      canActivateWithFeature,
    ],
    canDeactivate: [canDeactivate],
    component: AssemblyBuilderComponent,
    data: {
      breadcrumb: { skip: true },
      menuType: menuType.home,
      menuItemIds: ['menuAssemblies', 'menuMycontent'],
      assemblyBuilderGuard: { redirectTo: ROUTE_PATHS.ASSEMBLIES },
      featureGuard: { name: 'FEA-MEP-CRAFTTABLE', redirectTo: 'mycontent/item-library', useDefaultRedirect: false },
      assemblyCategory: AssemblyCategory.Assembly,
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
      canActivateWithValidSelectedCustomerRegionAndAcceptedTerms,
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
      WbsNodesLazyResolver,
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
      canActivateWithValidSelectedCustomerRegionAndAcceptedTerms,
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
      WbsNodesLazyResolver,
      breadcrumbData: BreadcrumbRoutingResolver,
      TrimbleContentExplorerResolver,
    },
  },
  {
    path: 'split-window-takeoff',
    loadChildren: () =>
      import('@hcworkspace/hcui/takeoff/split-window/feature').then((m) => m.HcuiTakeoffSplitWindowFeatureModule),
    canActivate: [canActivateWithValidAuthentication, canActivateWithValidSelectedCustomerRegionAndAcceptedTerms],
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
      WbsNodesLazyResolver,
      breadcrumbData: BreadcrumbRoutingResolver,
    },
  },
  {
    path: 'primary-drawing',
    loadChildren: () =>
      import('@hcworkspace/hcui/takeoff/split-window/feature').then((m) => m.HcuiTakeoffSplitDrawingFeatureModule),
    canActivate: [canActivateWithValidAuthentication, canActivateWithValidSelectedCustomerRegionAndAcceptedTerms],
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
    canActivate: [
      canActivateWithValidAuthentication,
      canActivateWithValidSelectedCustomerRegionAndAcceptedTerms,
      canActivateWithSelectedEstimate,
    ],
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
    canActivate: [
      canActivateWithValidAuthentication,
      canActivateWithValidSelectedCustomerRegionAndAcceptedTerms,
      canActivateWithSelectedEstimate,
    ],
    resolve: [drawingsResolver],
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
    canActivate: [
      canActivateWithValidAuthentication,
      canActivateWithValidSelectedCustomerRegionAndAcceptedTerms,
      canActivateWithSelectedEstimate,
    ],
    data: {
      breadcrumb: { skip: true },
      estimatesGuard: { redirectTo: APP_ROUTE_PATHS.HOME_PAGE },
      menuType: menuType.estimates,
    },
  },
  {
    path: 'estimate-landing-page',
    component: EstimateLandingPageComponent,
    data: {
      breadcrumb: { skip: true },
      estimatesGuard: { redirectTo: APP_ROUTE_PATHS.HOME_PAGE },
      menuType: menuType.estimates,
    },
  },
  {
    path: 'estimate-closeout',
    children: estimateCloseoutRoutes(menuType),
    canActivate: [
      canActivateWithValidAuthentication,
      canActivateWithValidSelectedCustomerRegionAndAcceptedTerms,
      canActivateWithSelectedEstimate,
    ],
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
    canActivate: [canActivateWithValidAuthentication, canActivateWithValidSelectedCustomerRegionAndAcceptedTerms],
    data: {
      breadcrumb: {
        label: (breadcrumb, activatedRouteSnapshot) => activatedRouteSnapshot.data.breadcrumbData,
      },
      menuType: menuType.home,
      menuItemIds: ['menuContacts'],
    },
    resolve: {
      breadcrumbData: ContactsBreadcrumbResolver,
    },
  },
  {
    path: 'settings',
    loadChildren: () =>
      import('@hcworkspace/shared/estimating/user-company-settings/feature').then(
        (m) => m.SharedUserCompanySettingsFeatureModule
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
    canActivate: [canActivateWithValidAuthentication, canActivateWithValidSelectedCustomerRegionAndAcceptedTerms],
  },
  {
    path: 'attachments',
    children: [...attachmentsFeatureRoutes],
    pathMatch: 'full',
    canActivate: [
      canActivateWithValidAuthentication,
      canActivateWithValidSelectedCustomerRegionAndAcceptedTerms,
      canActivateWithSelectedProject,
    ],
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
    canActivate: [canActivateWithValidAuthentication, canActivateWithValidSelectedCustomerRegionAndAcceptedTerms],
    canDeactivate: [canDeactivate],
    resolve: {
      ProjectsResolverService,
      AllEstimatesResolverService,
      user: UserResolverService,
      breadcrumbData: AllEstimatesBreadcrumbResolver,
    },
    data: {
      breadcrumb: {
        label: (breadcrumb, activatedRouteSnapshot) => {
          return activatedRouteSnapshot.data.breadcrumbData;
        },
        showBreadcrumb: true,
      },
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
    providers: [{ provide: ReportEmbedSetupService, useClass: QuotationReportSetupService }],
    canActivate: [
      canActivateWithValidAuthentication,
      canActivateWithValidSelectedCustomerRegionAndAcceptedTerms,
      QuotationReportsGuard,
    ],
    data: {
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
  {
    path: BID_BREAKDOWN_ROUTE_PATHS.LIST,
    component: BidBreakdownDefinitionsComponent,
    canActivate: [
      canActivateWithValidAuthentication,
      canActivateWithValidSelectedCustomerRegionAndAcceptedTerms,
      canActivateWithSelectedEstimate,
      canActivateWithFeatureFlag,
    ],
    data: {
      breadcrumb: {
        label: (_breadcrumb, activatedRouteSnapshot) => {
          return activatedRouteSnapshot.data.breadcrumbData;
        },
      },
      estimatesGuard: { redirectTo: APP_ROUTE_PATHS.HOME_PAGE },
      menuType: menuType.estimates,
      menuItemIds: ['menuBidBreakdown', 'menuCloseout'],
      featureFlagGuard: {
        name: 'TruEst_BidBreakdown',
        redirectTo: '',
        useDefaultRedirect: false,
      },
    },
    resolve: {
      breadcrumbData: bidBreakdownBreadcrumbResolver,
    },
  },
  {
    path: BID_BREAKDOWN_ROUTE_PATHS.VIEW,
    component: BidBreakdownComponent,
    canActivate: [
      canActivateWithValidAuthentication,
      canActivateWithValidSelectedCustomerRegionAndAcceptedTerms,
      canActivateWithSelectedEstimate,
      canActivateWithFeatureFlag,
      BidBreakdownCalculationReadyGuard,
      BidBreakdownViewGuard,
    ],
    data: {
      breadcrumb: {
        label: (_breadcrumb, activatedRouteSnapshot) => {
          return activatedRouteSnapshot.data.breadcrumbData;
        },
      },
      estimatesGuard: { redirectTo: APP_ROUTE_PATHS.HOME_PAGE },
      menuType: menuType.estimates,
      menuItemIds: ['menuBidBreakdown', 'menuCloseout'],
      featureFlagGuard: {
        name: 'TruEst_BidBreakdown',
        redirectTo: '',
        useDefaultRedirect: false,
      },
      bidBreakdownGuard: { redirectTo: BID_BREAKDOWN_ROUTE_PATHS.LIST },
    },
    resolve: {
      breadcrumbData: bidBreakdownBreadcrumbResolver,
    },
  },
  {
    path: BID_BREAKDOWN_ROUTE_PATHS.REPORT,
    component: ReportsComponent,
    providers: [{ provide: ReportEmbedSetupService, useClass: BidBreakdownReportSetupService }],
    canActivate: [
      canActivateWithValidAuthentication,
      canActivateWithValidSelectedCustomerRegionAndAcceptedTerms,
      canActivateWithSelectedEstimate,
      canActivateWithFeatureFlag,
      BidBreakdownViewGuard,
    ],
    data: {
      estimatesGuard: { redirectTo: APP_ROUTE_PATHS.HOME_PAGE },
      menuType: menuType.estimates,
      breadcrumb: {
        label: (_breadcrumb, activatedRouteSnapshot) => {
          return activatedRouteSnapshot.data.breadcrumbData;
        },
      },
      featureFlagGuard: {
        name: 'TruEst_BidBreakdown',
        redirectTo: '',
        useDefaultRedirect: false,
      },
      bidBreakdownGuard: { redirectTo: BID_BREAKDOWN_ROUTE_PATHS.LIST },
    },
    resolve: {
      breadcrumbData: bidBreakdownBreadcrumbResolver,
    },
  },
];

@NgModule({
  imports: [
    RouterModule.forRoot(appRoutes, {
      scrollPositionRestoration: 'enabled',
      bindToComponentInputs: true,
    }),
  ],
  exports: [RouterModule],
})
export class AppRoutingModule {}
