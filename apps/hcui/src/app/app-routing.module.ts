import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import {
  EquipmentResolverService,
  GeneralExpenseResolverService,
  LaborResolverService,
  SubResolverService,
  closeoutRoutes,
  estimateCloseoutRoutes,
} from '@hcworkspace/hcui/closeout/feature';
import {
  EstimateV1Guard,
  EstimatesComponent,
  EstimatesGuard,
  EstimatesProjectGuard,
  EstimatesResolverService,
  UserResolverService,
} from '@hcworkspace/hcui/estimates/feature';
import { itemManagerRoutes } from '@hcworkspace/hcui/item-manager/feature';
import {
  PicklistSetupEstimateResolver,
  SystemSetupEstimateResolver,
  picklistRoutes,
} from '@hcworkspace/hcui/legacy/picklist/feature';
import {
  TakeoffGuard,
  TakeoffResolverService,
  takeoffRoutes,
  ticksheetRoutes,
} from '@hcworkspace/hcui/legacy/takeoff/feature';
import { McaaAuthenticationComponent } from '@hcworkspace/hcui/mcaa/feature';
import { ProjectsComponent } from '@hcworkspace/hcui/projects/feature';
import {
  MepAuthenticateGuard,
  MepLoginAuthenticateGuard,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LogoutComponent } from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { contactsFeatureRoutes } from '@hcworkspace/shared-platform-mep-contacts-feature';
import { sharedSitesFeatureRoutes } from '@hcworkspace/shared-platform-mep-sites-feature';
import { AccessGuard, FeatureGuard } from '@hcworkspace/shared/application/guard/data-access';
import { TopBarElements } from '@hcworkspace/shared/application/navigation/model';
import { distributorsFeatureRoutes } from '@hcworkspace/shared/content/distributor/management/feature';
import { attachmentsFeatureRoutes } from '@hcworkspace/shared/estimating/attachments/feature';
import { ROUTE_PATHS } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import {
  AssembliesComponent,
  AssembliesGuard,
  AssembliesResolver,
  AssembliesTakeoffResolver,
  AssemblyBuilderComponent,
  AssemblyBuilderGuard,
} from '@hcworkspace/shared/estimating/custom-assemblies/feature';
import {
  DrawingsResolver,
  TakeoffOptionsComponent,
  drawingRoutes,
} from '@hcworkspace/shared/estimating/drawings/feature';
import { uiCommonRoutes } from '@hcworkspace/shared/legacy/ui-common';
import { FeatureFlagGuard } from '@hcworkspace/shared/legacy/utils-common';
import {
  CustomerResolverService,
  InvalidLicenseComponent,
  MepCustomerComponent,
} from '@hcworkspace/shared/platform/mep-license/feature';
import { ProjectsResolverService } from '@hcworkspace/shared/platform/projects/feature';
import { CanDeactivateGuard, RedirectGuard } from '@hcworkspace/shared/utilities/routing';
import {
  EstimateV2Guard,
  WbsNodesResolverService,
  estimateTakeoffRoutes,
  scopeName as estimateTakeoffScope,
} from '@hcworkspace/takeoff/estimate/feature';
import { ApierrorComponent } from './apierror/apierror.component';
import { McaaUserSettingComponent } from './mcaa-user-setting/mcaa-user-setting.component';
import { menuType } from './menu/menu-type';
import { BreadcrumbRoutingResolver } from './services/breadcrumb-resolvers/breadcrumb-routing.resolver';
import { DistributorsGuard } from './services/guards/distributors.guard';
import { HideSystemsGuard } from './services/guards/hide-systems.guard';
import { PhysicalDrawingsGuard } from './services/guards/physical.drawings.guard';
import { ProjectNameBreadcrumbResolver } from '@hcworkspace/hcui/shared/util/breadcrumbs';

const appRoutes: Routes = [
  { path: 'externalRedirect', component: RedirectGuard, canActivate: [RedirectGuard] },
  { path: '', redirectTo: 'projects', pathMatch: 'full' },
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
      EstimatesResolverService,
      user: UserResolverService,
      breadcrumbData: ProjectNameBreadcrumbResolver,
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
      EstimatesResolverService,
      user: UserResolverService,
      breadcrumbData: ProjectNameBreadcrumbResolver,
    },
  },
  {
    path: 'projects',
    component: ProjectsComponent,
    pathMatch: 'full',
    canActivate: [MepAuthenticateGuard, AccessGuard],
    resolve: { ProjectsResolverService, EstimatesResolverService, user: UserResolverService },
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
    component: AssembliesComponent,
    canActivate: [MepAuthenticateGuard, AccessGuard, AssembliesGuard, FeatureFlagGuard, FeatureGuard],
    data: {
      breadcrumb: { skip: true },
      featureFlagGuard: { name: 'TruEst_AccessCraftTable', redirectTo: 'mycontent', useDefaultRedirect: false },
      featureGuard: { name: 'FEA-MEP-CRAFTTABLE', redirectTo: 'mycontent', useDefaultRedirect: false },
      menuType: menuType.home,
      menuItemIds: ['menuAssemblies'],
      assembliesGuard: { redirectTo: '' },
    },
    resolve: { AssembliesResolver },
  },
  {
    path: ROUTE_PATHS.ASSEMBLY_BUILDER,
    canActivate: [
      MepAuthenticateGuard,
      AccessGuard,
      AssembliesGuard,
      AssemblyBuilderGuard,
      FeatureFlagGuard,
      FeatureGuard,
    ],
    canDeactivate: [CanDeactivateGuard],
    component: AssemblyBuilderComponent,
    data: {
      breadcrumb: { skip: true },
      featureFlagGuard: { name: 'TruEst_AccessCraftTable', redirectTo: 'mycontent', useDefaultRedirect: false },
      featureGuard: { name: 'FEA-MEP-CRAFTTABLE', redirectTo: 'mycontent', useDefaultRedirect: false },
      menuType: menuType.home,
      menuItemIds: ['menuAssemblies'],
      assembliesGuard: { redirectTo: '' },
      assemblyBuilderGuard: { redirectTo: ROUTE_PATHS.ASSEMBLIES },
    },
  },
  {
    path: 'takeoff',
    children: [...takeoffRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard, EstimatesGuard, EstimateV1Guard, TakeoffGuard],
    resolve: { TakeoffResolverService },
    data: {
      breadcrumb: { skip: true },
      estimateV1Guard: {
        routeEstimateTakeoff: 'estimate-takeoff/audit-trail',
        routeGraphicalTakeoff: 'graphical-takeoff',
      },
      estimatesGuard: { redirectTo: 'estimates' },
      takeoffGuard: { redirectTo: 'ticksheet' },
      menuType: menuType.estimates,
      menuItemIds: ['menuTakeoff'],
    },
  },
  {
    path: 'ticksheet',
    children: [...ticksheetRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard, EstimatesGuard, EstimateV1Guard],
    resolve: { TakeoffResolverService },
    data: {
      breadcrumb: { skip: true },
      estimatesGuard: { redirectTo: 'estimates' },
      estimateV1Guard: {
        routeEstimateTakeoff: 'estimate-takeoff/audit-trail',
        routeGraphicalTakeoff: 'graphical-takeoff',
      },
      menuType: menuType.estimates,
      menuItemIds: ['menuTicksheet'],
    },
  },
  {
    path: 'estimate-takeoff',
    children: estimateTakeoffRoutes(menuType),
    canActivate: [EstimatesGuard, EstimateV2Guard, MepAuthenticateGuard, AccessGuard],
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
        routeOldTicksheet: 'ticksheet',
        routeOldTakeoff: 'takeoff',
        routeEstimateTakeoff: 'estimate-takeoff/audit-trail',
        routeGraphicalTakeoff: 'graphical-takeoff',
      },
      menuType: menuType.estimates,
    },
    resolve: { WbsNodesResolverService, breadcrumbData: BreadcrumbRoutingResolver, AssembliesTakeoffResolver },
  },
  {
    path: 'graphical-takeoff',
    loadChildren: () =>
      import('@hcworkspace/takeoff/graphical/feature').then((m) => m.HcuiTakeoffGraphicalFeatureModule),
    canActivate: [EstimatesGuard, EstimateV2Guard, MepAuthenticateGuard, AccessGuard],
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
        routeOldTicksheet: 'ticksheet',
        routeOldTakeoff: 'takeoff',
        routeEstimateTakeoff: 'estimate-takeoff/audit-trail',
        routeGraphicalTakeoff: 'graphical-takeoff',
      },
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
    path: 'summary',
    loadChildren: () => import('@hcworkspace/hcui/summary/feature').then((m) => m.HcuiSummaryFeatureModule),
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
    canActivate: [MepAuthenticateGuard, AccessGuard, EstimatesGuard, PhysicalDrawingsGuard],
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
  { path: 'picklist', redirectTo: '/systems' },
  {
    path: 'systems',
    children: [...picklistRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard, EstimatesGuard, FeatureFlagGuard, HideSystemsGuard],
    resolve: {
      systemsetupestimate: SystemSetupEstimateResolver,
      systemsetuppicklisttenantestimate: PicklistSetupEstimateResolver,
    },
    data: {
      breadcrumb: { skip: true },
      context: 'TENANT',
      featureFlagGuard: { name: 'TruEst_Hide_Systems', redirectTo: '', useDefaultRedirect: true },
      estimatesGuard: { redirectTo: 'estimates' },
      menuType: menuType.estimates,
      menuItemIds: ['menuSystems'],
    },
  },
  {
    path: 'closeout',
    children: [...closeoutRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard, EstimatesGuard],
    resolve: {
      equipments: EquipmentResolverService,
      generalexpenses: GeneralExpenseResolverService,
      labors: LaborResolverService,
      subs: SubResolverService,
    },
    data: {
      breadcrumb: { skip: true },
      estimatesGuard: { redirectTo: 'estimates' },
      menuType: menuType.estimates,
      menuItemIds: ['menuCloseout'],
    },
  },
  {
    path: 'estimate-closeout',
    children: estimateCloseoutRoutes(menuType),
    canActivate: [MepAuthenticateGuard, AccessGuard, EstimatesGuard],
    data: {
      breadcrumb: {
        label: (breadcrumb, activatedRouteSnapshot) => {
          return activatedRouteSnapshot.data.breadcrumbData;
        },
        routeInterceptor: (routeLink, breadcrumb) => {
          //this function cancels the redirection generated by the xng-breadcrumb library and is necessary when a route has children.
          //We don't need this redirect because the breadcrumbs generated by us also include the routes to which we need to be redirected.
          return null;
        },
      },
      estimatesGuard: { redirectTo: 'estimates' },
      menuType: menuType.estimates,
    },
    resolve: { breadcrumbData: BreadcrumbRoutingResolver },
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
      shouldChangeExpanded: true,
    },
  },
  {
    path: 'sites',
    children: [...sharedSitesFeatureRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard],
    data: {
      breadcrumb: { skip: true },
      menuType: menuType.home,
      menuItemIds: ['menuSites'],
      shouldChangeExpanded: true,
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
];

@NgModule({
  providers: [RedirectGuard, EstimatesGuard, PhysicalDrawingsGuard],
  declarations: [RedirectGuard],
  imports: [
    RouterModule.forRoot(appRoutes, { scrollPositionRestoration: 'enabled', relativeLinkResolution: 'legacy' }),
  ],
  exports: [RouterModule],
})
export class AppRoutingModule {}
