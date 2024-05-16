
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { estimateCloseoutRoutes } from '@hcworkspace/hcui/closeout/feature';
import {
  AllEstimatesComponent,
  AllEstimatesResolverService,
  DeletedProjectGuard,
  EstimatesComponent,
  EstimatesGuard,
  EstimatesProjectGuard,
  ProjectEstimatesResolverService,
  UserResolverService,
} from '@hcworkspace/hcui/estimates/feature';
import { itemManagerRoutes } from '@hcworkspace/hcui/item-manager/feature';
import { McaaAuthenticationComponent } from '@hcworkspace/hcui/mcaa/feature';
import { ProjectsComponent } from '@hcworkspace/hcui/projects/feature';
import { MainPageBreadcrumbResolver } from '@hcworkspace/hcui/shared/util/breadcrumbs';
import {
  MepAuthenticateGuard,
  MepLoginAuthenticateGuard,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LogoutComponent } from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { contactsFeatureRoutes } from '@hcworkspace/shared-platform-mep-contacts-feature';
import { AccessGuard, FeatureGuard } from '@hcworkspace/shared/application/guard/data-access';
import { TopBarElements } from '@hcworkspace/shared/application/navigation/model';
import { distributorsFeatureRoutes } from '@hcworkspace/shared/content/distributor/management/feature';
import { attachmentsFeatureRoutes } from '@hcworkspace/shared/estimating/attachments/feature';
import { ROUTE_PATHS } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import {
  AssembliesComponent,
  AssemblyBuilderComponent,
  AssemblyBuilderGuard,
} from '@hcworkspace/shared/estimating/custom-assemblies-new/feature';
import {
  AssembliesComponent as AssembliesComponentOld,
  AssembliesGuard as AssembliesGuardOld,
  AssembliesResolver as AssembliesResolverOld,
  AssembliesTakeoffResolver,
  AssemblyBuilderComponent as AssemblyBuilderComponentOld,
  AssemblyBuilderGuard as AssemblyBuilderGuardOld,
} from '@hcworkspace/shared/estimating/custom-assemblies/feature';
import {
  DrawingsResolver,
  TakeoffOptionsComponent,
  drawingRoutes,
} from '@hcworkspace/shared/estimating/drawings/feature';
import { FavoriteListsContainerComponent } from '@hcworkspace/shared/estimating/favorite-lists/feature';
import { uiCommonRoutes } from '@hcworkspace/shared/legacy/ui-common';
import { AntiFeatureFlagGuard, FeatureFlagGuard } from '@hcworkspace/shared/legacy/utils-common';
import {
  CustomerResolverService,
  InvalidLicenseComponent,
  MepCustomerComponent,
} from '@hcworkspace/shared/platform/mep-license/feature';
import { ProjectsResolverService } from '@hcworkspace/shared/platform/projects/feature';
import { CanDeactivateGuard, RedirectGuard } from '@hcworkspace/shared/utilities/routing';
import {
  EstimateTakeoffComponent,
  EstimateV2Guard,
  WbsNodesResolverService,
  featureScopeName as estimateTakeoffScope,
} from '@hcworkspace/takeoff/estimate/feature';
import { ApierrorComponent } from './apierror/apierror.component';
import { McaaUserSettingComponent } from './mcaa-user-setting/mcaa-user-setting.component';
import { menuType } from './menu/menu-type';
import { BreadcrumbRoutingResolver } from './services/breadcrumb-resolvers/breadcrumb-routing.resolver';
import { DistributorsGuard } from './services/guards/distributors.guard';
import { ReportsComponent } from '@hcworkspace/hcui/shared/reports/feature';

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
    canActivate: [MepAuthenticateGuard],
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
    canActivate: [MepAuthenticateGuard],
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
    canActivate: [MepAuthenticateGuard],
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
    canActivate: [MepAuthenticateGuard, AccessGuard],
    data: {
      breadcrumb: { skip: true },
      menuType: menuType.home,
    },
  },
  {
    path: 'mcaareload',
    component: McaaAuthenticationComponent,
    canActivate: [MepAuthenticateGuard, AccessGuard],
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
    canActivate: [MepAuthenticateGuard, AccessGuard, EstimatesProjectGuard],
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
      ProjectEstimatesResolverService,
      user: UserResolverService,
      breadcrumbData: MainPageBreadcrumbResolver,
    },
  },
  {
    path: ':projectId/estimates/create-estimate',
    canActivate: [MepAuthenticateGuard, AccessGuard, EstimatesProjectGuard],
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
      ProjectEstimatesResolverService,
      user: UserResolverService,
      breadcrumbData: MainPageBreadcrumbResolver,
    },
  },
  {
    path: 'projects',
    component: ProjectsComponent,
    pathMatch: 'full',
    canActivate: [MepAuthenticateGuard, AccessGuard],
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
    path: 'mycontent',
    children: [...itemManagerRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard],
    data: {
      breadcrumb: { skip: true },
      myContentGuard: { redirectTo: 'estimates' },
      menuType: menuType.home,
      menuItemIds: ['menuMycontent'],
      shouldChangeExpanded: true,
    },
  },
  {
    path: 'mycontent/favorite-lists',
    component: FavoriteListsContainerComponent,
    pathMatch: 'full',
    canActivate: [MepAuthenticateGuard, AccessGuard, FeatureFlagGuard],
    data: {
      breadcrumb: { skip: true },
      featureFlagGuard: { name: 'TruEst_DEV_FavouritesNewUX', redirectTo: 'mycontent', useDefaultRedirect: false },
      menuType: menuType.home,
      menuItemIds: ['menuNewFavorites', 'menuMycontent'],
    },
  },
  {
    path: 'mycontent/item-library-new',
    loadChildren: () =>
      import('@hcworkspace/shared/estimating/item-library/feature').then(
        (m) => m.SharedEstimatingItemLibraryFeatureModule
      ),
    canActivate: [MepAuthenticateGuard, AccessGuard, FeatureFlagGuard],
    data: {
      breadcrumb: { skip: true },
      featureFlagGuard: { name: 'TruEst_ItemLibraryNew', redirectTo: 'mycontent', useDefaultRedirect: false },
      menuType: menuType.home,
      menuItemIds: ['menuNewItemLibrary', 'menuMycontent'],
    },
  },
  {
    path: 'mydistributors',
    children: [...distributorsFeatureRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard, DistributorsGuard],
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
    path: ROUTE_PATHS.ASSEMBLIES,
    component: AssembliesComponentOld,
    canActivate: [MepAuthenticateGuard, AccessGuard, AssembliesGuardOld, FeatureGuard, AntiFeatureFlagGuard],
    data: {
      breadcrumb: { skip: true },
      antiFeatureFlagGuard: {
        name: 'CT_TrimbleCreatorReplacement',
        redirectTo: ROUTE_PATHS.ASSEMBLIES_NEW,
        useDefaultRedirect: false,
      },
      menuType: menuType.home,
      menuItemIds: ['menuAssemblies', 'menuMycontent'],
      assembliesGuard: { redirectTo: '' },
      featureGuard: { name: 'FEA-MEP-CRAFTTABLE', redirectTo: 'mycontent/item-library-new', useDefaultRedirect: false },
    },
    resolve: { AssembliesResolverOld },
  },
  {
    path: ROUTE_PATHS.ASSEMBLIES_NEW,
    canActivate: [MepAuthenticateGuard, AccessGuard, FeatureFlagGuard, FeatureGuard],
    component: AssembliesComponent,
    data: {
      breadcrumb: { skip: true },
      menuType: menuType.home,
      menuItemIds: ['menuAssemblies', 'menuMycontent'],
      assembliesGuard: { redirectTo: '' },
      featureFlagGuard: {
        name: 'CT_TrimbleCreatorReplacement',
        redirectTo: ROUTE_PATHS.ASSEMBLIES,
        useDefaultRedirect: false,
      },
      featureGuard: { name: 'FEA-MEP-CRAFTTABLE', redirectTo: 'mycontent/item-library-new', useDefaultRedirect: false },
    },
  },
  {
    path: ROUTE_PATHS.ASSEMBLY_BUILDER,
    canActivate: [MepAuthenticateGuard, AccessGuard, AssembliesGuardOld, AssemblyBuilderGuardOld, FeatureGuard],
    canDeactivate: [CanDeactivateGuard],
    component: AssemblyBuilderComponentOld,
    data: {
      breadcrumb: { skip: true },
      featureGuard: { name: 'FEA-MEP-CRAFTTABLE', redirectTo: 'mycontent/item-library-new', useDefaultRedirect: false },
      menuType: menuType.home,
      menuItemIds: ['menuAssemblies', 'menuMycontent'],
      assembliesGuard: { redirectTo: '' },
      assemblyBuilderGuard: { redirectTo: ROUTE_PATHS.ASSEMBLIES },
    },
  },
  {
    path: ROUTE_PATHS.ASSEMBLY_BUILDER_NEW,
    canActivate: [MepAuthenticateGuard, AccessGuard, AssemblyBuilderGuard, FeatureGuard],
    canDeactivate: [CanDeactivateGuard],
    component: AssemblyBuilderComponent,
    data: {
      breadcrumb: { skip: true },
      menuType: menuType.home,
      menuItemIds: ['menuAssemblies', 'menuMycontent'],
      assembliesGuard: { redirectTo: '' },
      assemblyBuilderGuard: { redirectTo: ROUTE_PATHS.ASSEMBLIES_NEW },
      featureGuard: { name: 'FEA-MEP-CRAFTTABLE', redirectTo: 'mycontent/item-library-new', useDefaultRedirect: false },
    },
  },
  {
    path: 'estimate-takeoff',
    component: EstimateTakeoffComponent,
    canActivate: [EstimatesGuard, EstimateV2Guard, MepAuthenticateGuard, AccessGuard, DeletedProjectGuard],
    data: {
      breadcrumb: {
        label: (breadcrumb, activatedRouteSnapshot) => {
          return activatedRouteSnapshot.data.breadcrumbData;
        },
      },
      breadcrumbScopeName: estimateTakeoffScope,
      routeTranslationKey: 'takeoff',
      estimatesGuard: { redirectTo: 'estimates' },
      estimateV2Guard: {
        routeEstimateTakeoff: 'estimate-takeoff',
        routeGraphicalTakeoff: 'graphical-takeoff',
      },
      deletedProjectGuard: { redirectTo: 'all-estimates' },
      menuType: menuType.estimates,
    },
    resolve: {
      WbsNodesResolverService,
      breadcrumbData: BreadcrumbRoutingResolver,
      AssembliesTakeoffResolver,
    },
  },
  {
    path: 'graphical-takeoff',
    loadChildren: () =>
      import('@hcworkspace/takeoff/graphical/feature').then((m) => m.HcuiTakeoffGraphicalFeatureModule),
    canActivate: [EstimatesGuard, EstimateV2Guard, MepAuthenticateGuard, AccessGuard, DeletedProjectGuard],
    data: {
      breadcrumb: {
        label: (breadcrumb, activatedRouteSnapshot) => {
          return activatedRouteSnapshot.data.breadcrumbData;
        },
      },
      breadcrumbScopeName: estimateTakeoffScope,
      routeTranslationKey: 'takeoff',
      estimatesGuard: { redirectTo: 'estimates' },
      estimateV2Guard: {
        routeEstimateTakeoff: 'estimate-takeoff',
        routeGraphicalTakeoff: 'graphical-takeoff',
      },
      deletedProjectGuard: { redirectTo: 'all-estimates' },
      menuType: menuType.estimates,
      menuItemIds: ['menuGraphicalTakeoff'],
    },
    resolve: {
      WbsNodesResolverService,
      breadcrumbData: BreadcrumbRoutingResolver,
      AssembliesTakeoffResolver,
    },
  },
  {
    path: 'split-window-takeoff',
    loadChildren: () =>
      import('@hcworkspace/takeoff/estimate/feature').then((m) => m.HcuiTakeoffSplitWindowFeatureModule),
    canActivate: [MepAuthenticateGuard, AccessGuard, FeatureFlagGuard],
    data: {
      breadcrumb: {
        label: (breadcrumb, activatedRouteSnapshot) => {
          return activatedRouteSnapshot.data.breadcrumbData;
        },
      },
      breadcrumbScopeName: estimateTakeoffScope,
      routeTranslationKey: 'takeoff',
      estimatesGuard: { redirectTo: 'estimates' },
      estimateV2Guard: {
        routeEstimateTakeoff: 'estimate-takeoff',
        routeGraphicalTakeoff: 'graphical-takeoff',
      },
      menuType: menuType.estimates,
      menuItemIds: ['menuGraphicalTakeoff'],
      featureFlagGuard: {
        name: 'TruEst_DEV_2DTakeoffCanvasSeparateWindow',
        redirectTo: 'apiError',
        useDefaultRedirect: false,
      },
    },
    resolve: {
      WbsNodesResolverService,
      breadcrumbData: BreadcrumbRoutingResolver,
      AssembliesTakeoffResolver,
    },
  },
  {
    path: 'primary-drawing',
    loadChildren: () =>
      import('@hcworkspace/hcui/split-primary-drawing/feature').then((m) => m.HcuiSplitPrimaryDrawingFeatureModule),
    canActivate: [MepAuthenticateGuard, AccessGuard, FeatureFlagGuard],
    data: {
      breadcrumb: { skip: true },
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: true,
      } as TopBarElements,
      isSidebarShown: false,
      featureFlagGuard: {
        name: 'TruEst_DEV_2DTakeoffCanvasSeparateWindow',
        redirectTo: 'apiError',
        useDefaultRedirect: false,
      },
    },
  },
  {
    path: 'summary',
    loadChildren: () =>
      import('@hcworkspace/hcui/takeoff/summary/feature').then((m) => m.HcuiTakeoffSummaryFeatureModule),
    canActivate: [MepAuthenticateGuard, AccessGuard, EstimatesGuard],
    data: {
      //the breadcrumbs are added on the child routes
      breadcrumb: { skip: true },
      estimatesGuard: { redirectTo: 'estimates' },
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
    canActivate: [MepAuthenticateGuard, AccessGuard, EstimatesGuard],
    resolve: [DrawingsResolver],
    data: {
      breadcrumb: { skip: true },
      estimatesGuard: { redirectTo: 'estimates' },
      menuType: menuType.estimates,
      menuItemIds: ['menuDrawings'],
    },
  },
  {
    path: 'takeoff-options',
    component: TakeoffOptionsComponent,
    canActivate: [MepAuthenticateGuard, AccessGuard, EstimatesGuard],
    data: {
      breadcrumb: { skip: true },
      estimatesGuard: { redirectTo: 'estimates' },
      menuType: menuType.estimates,
    },
  },
  {
    path: 'estimate-closeout',
    children: estimateCloseoutRoutes(menuType),
    canActivate: [MepAuthenticateGuard, AccessGuard, EstimatesGuard],
    data: {
      breadcrumb: { skip: true },
      estimatesGuard: { redirectTo: 'estimates' },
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
    path: 'uicommon',
    children: [...uiCommonRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard, EstimatesGuard],
    data: {
      breadcrumb: { skip: true },
      estimatesGuard: { redirectTo: 'estimates' },
    },
  },
  {
    path: 'contacts',
    children: [...contactsFeatureRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard],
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
    canActivate: [MepAuthenticateGuard, AccessGuard],
  },
  {
    path: 'attachments',
    children: [...attachmentsFeatureRoutes],
    pathMatch: 'full',
    canActivate: [MepAuthenticateGuard, AccessGuard, EstimatesProjectGuard],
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
    canActivate: [MepAuthenticateGuard, AccessGuard],
    resolve: { ProjectsResolverService, AllEstimatesResolverService, user: UserResolverService },
    data: {
      breadcrumb: { skip: true },
      menuType: menuType.home,
      menuItemIds: ['menuAllEstimates'],
    },
  },
  {
    path: 'mycontent/companywbs',
    loadChildren: () => import('@hcworkspace/hcui/wbs/feature').then(mod => mod.companyWbsRoutes),
    data: {
      breadcrumb: { skip: true }
    },
  },
  {
    path: 'estimatewbs',
    loadChildren: () => import('@hcworkspace/hcui/wbs/feature').then((mod) => mod.estimateWbsRoutes),
    data: {
      breadcrumb: { skip: true }
    },
  },
  {
    path: 'reports',
    component: ReportsComponent,
    canActivate: [MepAuthenticateGuard, AccessGuard, FeatureFlagGuard],
    data: {
      featureFlagGuard: {
        name: 'TruEst_DEV_QuotationbyAreaReport',
        redirectTo: '',
        useDefaultRedirect: false,
      },
      menuType: 'Estimates',
      breadcrumb: { skip: true }
    },
  },
];

@NgModule({
  providers: [RedirectGuard, EstimatesGuard],
  declarations: [RedirectGuard],
  imports: [RouterModule.forRoot(appRoutes, { scrollPositionRestoration: 'enabled' })],
  exports: [RouterModule],
})
export class AppRoutingModule { }
