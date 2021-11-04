import { NgModule } from '@angular/core';
import { Route, RouterModule, Routes } from '@angular/router';
import { RegionSelectionComponent } from '@hcworkspace/application-settings';
import {
  adminpicklistRoutes,
  AllpicklistsResolveService,
  ManufacturersResolveService,
  SystemsResolver,
  TheronGuard,
} from '@hcworkspace/hcui/adminpicklist';
import { AttachmentsComponent } from '@hcworkspace/hcui/attachments/feature';
import {
  closeoutRoutes,
  EquipmentResolverService,
  estimateCloseoutRoutes,
  GeneralExpenseResolverService,
  LaborResolverService,
  SubResolverService,
} from '@hcworkspace/hcui/closeout/feature';
import { drawingRoutes, DrawingsResolver, TakeoffOptionsComponent } from '@hcworkspace/shared/drawings/feature';
import {
  estimateTakeoffRoutes,
  EstimateV2Guard,
  WbsNodesResolverService,
} from '@hcworkspace/hcui/estimate-takeoff/feature';
import {
  MepCustomerComponent,
  CustomerResolverService,
  LicenseExpiredComponent,
} from '@hcworkspace/shared/mep-license/feature';
import { takeoffRoutes, ticksheetRoutes, TakeoffResolverService, TakeoffGuard } from '@hcworkspace/takeoff';
import {
  EstimatesGuard,
  EstimatesProjectGuard,
  EstimatesResolverService,
  estimatesRoutes,
  EstimateV1Guard,
} from '@hcworkspace/hcui/estimates/feature';
import { itemManagerRoutes } from '@hcworkspace/hcui/item-manager/feature';
import { McaaAuthenticationComponent } from '@hcworkspace/hcui/mcaa/feature';
import {
  picklistRoutes,
  PicklistSetupEstimateResolver,
  SystemSetupEstimateResolver,
} from '@hcworkspace/hcui/picklist/feature';
import { ProjectsComponent, ProjectsResolverService } from '@hcworkspace/hcui/projects/feature';
import {
  scheduleItemsRoutes,
  ScheduleItemsSavingGuard,
  UnassignedScheduleItemsGuard,
} from '@hcworkspace/schedule-items';
import { contactsFeatureRoutes } from '@hcworkspace/shared/contacts/feature';
import { distributorsFeatureRoutes } from '@hcworkspace/shared/content/distributor/management/feature';
import { MepAuthenticateGuard, MepLoginAuthenticateGuard } from '@hcworkspace/shared/mep-authenticate/data-access';
import { HcuiMenuType, TopBarElements } from '@hcworkspace/shared/navigation/model';
import { sharedSitesFeatureRoutes } from '@hcworkspace/shared/sites/feature';
import { uiCommonRoutes } from '@hcworkspace/ui-common';
import { FeatureFlagGuard } from '@hcworkspace/utils-common';
import { ApierrorComponent } from './apierror/apierror.component';
import { EstimateSetupComponent } from './estimate-setup/estimate-setup.component';
import { AccessGuard } from './services/guards/access.guard';
import { EstimateSetupPhysicalDrawingGuard } from './services/guards/estimate-setup-physical-drawings.guard';
import { HideSystemsGuard } from './services/guards/hide-systems.guard';
import { PhysicalDrawingsGuard } from './services/guards/physical.drawings.guard';
import { RedirectGuard } from './services/guards/redirect.guard';
import { McaaUserSettingComponent } from './mcaa-user-setting/mcaa-user-setting.component';

const estimateSetupRoutes: Route[] = [
  {
    path: '',
    component: EstimateSetupComponent,
    children: [
      {
        path: '',
        redirectTo: 'drawings',
        pathMatch: 'full',
      },
      {
        path: 'drawings',
        children: [...drawingRoutes],
        canActivate: [EstimateSetupPhysicalDrawingGuard],
        resolve: [DrawingsResolver],
        data: {
          menuItemIds: ['menuDrawings'],
        },
      },
      {
        path: 'systems',
        children: [...picklistRoutes],
        resolve: {
          systemsetupestimate: SystemSetupEstimateResolver,
          systemsetuppicklisttenantestimate: PicklistSetupEstimateResolver,
        },
        canActivate: [FeatureFlagGuard, HideSystemsGuard],
        data: {
          context: 'TENANT',
          featureFlagGuard: { name: 'TruEst_Hide_Systems', redirectTo: '', useDefaultRedirect: true },
          menuItemIds: ['menuSystems'],
        },
      },
      {
        path: 'scheduleitems',
        children: [...scheduleItemsRoutes],
      },
    ],
    canActivate: [MepAuthenticateGuard, AccessGuard, EstimatesGuard],
  },
];

const appRoutes: Routes = [
  { path: 'externalRedirect', component: RedirectGuard, canActivate: [RedirectGuard] },
  { path: '', redirectTo: 'projects', pathMatch: 'full' },
  {
    path: 'customers',
    component: MepCustomerComponent,
    canActivate: [MepAuthenticateGuard],
    resolve: { CustomerResolverService },
    data: {
      topBarElements: <TopBarElements>{
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: true,
      },
      isSidebarShown: false,
    },
  },
  { path: 'login', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  {
    path: 'eula',
    loadChildren: () =>
      import('@hcworkspace/shared/terms-of-service/feature').then((m) => m.SharedTermsOfServiceFeatureModule),
    data: {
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
    path: 'region',
    component: RegionSelectionComponent,
    canActivate: [MepAuthenticateGuard],
    data: {
      topBarElements: <TopBarElements>{
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: false,
    },
  },
  {
    path: 'companysettings',
    component: RegionSelectionComponent,
    canActivate: [MepAuthenticateGuard],
    data: {
      topBarElements: <TopBarElements>{
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: true,
        isGainsightHidden: false,
        isUserSettingsHidden: false,
      },
      isSidebarShown: false,
    },
  },
  {
    path: 'mcaaauthentication',
    component: McaaAuthenticationComponent,
    canActivate: [MepAuthenticateGuard, AccessGuard],
    data: {
      menuType: HcuiMenuType.Home,
    },
  },
  { path: 'mcaareload', component: McaaAuthenticationComponent, canActivate: [MepAuthenticateGuard, AccessGuard] },
  {
    path: 'apiError',
    component: ApierrorComponent,
    data: {
      topBarElements: <TopBarElements>{
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      },
      isSidebarShown: false,
    },
  },
  { path: 'login/:code', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  {
    path: 'estimates',
    children: [...estimatesRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard],
    data: {
      menuType: HcuiMenuType.Projects,
      menuItemIds: ['menuEstimates'],
    },
  },
  {
    path: 'projects',
    component: ProjectsComponent,
    pathMatch: 'full',
    canActivate: [MepAuthenticateGuard, AccessGuard, FeatureFlagGuard],
    resolve: { ProjectsResolverService, EstimatesResolverService },
    data: {
      featureFlagGuard: { name: 'TruEst_Projects', redirectTo: '', useDefaultRedirect: true },
      menuType: HcuiMenuType.Home,
      menuItemIds: ['menuProjects'],
    },
  },
  {
    path: 'mycontent',
    children: [...itemManagerRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard],
    data: {
      myContentGuard: { redirectTo: 'estimates' },
      menuType: HcuiMenuType.Home,
      menuItemIds: ['menuMycontent'],
      shouldChangeExpanded: true,
    },
  },
  {
    path: 'mydistributors',
    children: [...distributorsFeatureRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard, FeatureFlagGuard],
    data: {
      featureFlagGuard: { name: 'CX_Distributor_Management', redirectTo: '', useDefaultRedirect: true },
      menuType: HcuiMenuType.Home,
      menuItemIds: ['menuMyDistributors'],
    },
  },
  {
    path: 'favorites',
    redirectTo: 'mycontent/favorites',
    pathMatch: 'full',
    canActivate: [MepAuthenticateGuard, AccessGuard],
    data: {
      menuItemIds: ['menuEstimateTakeoff'],
    },
  },
  {
    path: 'estimate-setup',
    children: [...estimateSetupRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard, EstimatesGuard],
    data: {
      estimatesGuard: { redirectTo: 'estimates' },
      menuType: HcuiMenuType.Estimates,
    },
  },
  {
    path: 'takeoff',
    children: [...takeoffRoutes],
    canActivate: [
      MepAuthenticateGuard,
      AccessGuard,
      EstimatesGuard,
      EstimateV1Guard,
      UnassignedScheduleItemsGuard,
      ScheduleItemsSavingGuard,
      TakeoffGuard,
    ],
    resolve: { TakeoffResolverService },
    data: {
      estimateV1Guard: {
        routeEstimateTakeoff: 'estimate-takeoff/audit-trail',
        routeGraphicalTakeoff: 'graphical-takeoff',
      },
      estimatesGuard: { redirectTo: 'estimates' },
      takeoffGuard: { redirectTo: 'ticksheet' },
      menuType: HcuiMenuType.Estimates,
      menuItemIds: ['menuTakeoff'],
    },
  },
  {
    path: 'ticksheet',
    children: [...ticksheetRoutes],
    canActivate: [
      MepAuthenticateGuard,
      AccessGuard,
      EstimatesGuard,
      EstimateV1Guard,
      UnassignedScheduleItemsGuard,
      ScheduleItemsSavingGuard,
    ],
    resolve: { TakeoffResolverService },
    data: {
      estimatesGuard: { redirectTo: 'estimates' },
      estimateV1Guard: {
        routeEstimateTakeoff: 'estimate-takeoff/audit-trail',
        routeGraphicalTakeoff: 'graphical-takeoff',
      },
      menuType: HcuiMenuType.Estimates,
      menuItemIds: ['menuTicksheet'],
    },
  },
  {
    path: 'estimate-takeoff',
    children: [...estimateTakeoffRoutes],
    canActivate: [EstimatesGuard, EstimateV2Guard, MepAuthenticateGuard, AccessGuard],
    data: {
      estimatesGuard: { redirectTo: 'estimates' },
      estimateV2Guard: {
        routeOldTicksheet: 'ticksheet',
        routeOldTakeoff: 'takeoff',
        routeEstimateTakeoff: 'estimate-takeoff/audit-trail',
        routeGraphicalTakeoff: 'graphical-takeoff',
      },
      menuType: HcuiMenuType.Estimates,
    },
    resolve: { WbsNodesResolverService },
  },
  {
    path: 'graphical-takeoff',
    loadChildren: () =>
      import('@hcworkspace/hcui/graphical-takeoff/feature').then((m) => m.HcuiGraphicalTakeoffFeatureModule),
    canActivate: [EstimatesGuard, EstimateV2Guard, MepAuthenticateGuard, AccessGuard],
    data: {
      estimatesGuard: { redirectTo: 'estimates' },
      estimateV2Guard: {
        routeOldTicksheet: 'ticksheet',
        routeOldTakeoff: 'takeoff',
        routeEstimateTakeoff: 'estimate-takeoff/audit-trail',
        routeGraphicalTakeoff: 'graphical-takeoff',
      },
      menuType: HcuiMenuType.Estimates,
      menuItemIds: ['menuGraphicalTakeoff'],
    },
    resolve: { WbsNodesResolverService },
  },
  {
    path: 'summary',
    loadChildren: () => import('@hcworkspace/hcui/summary/feature').then((m) => m.HcuiSummaryFeatureModule),
    canActivate: [MepAuthenticateGuard, AccessGuard, EstimatesGuard, ScheduleItemsSavingGuard],
    data: {
      estimatesGuard: { redirectTo: 'estimates' },
      menuType: HcuiMenuType.Estimates,
      menuItemIds: ['menuSummary'],
    },
  },
  {
    path: 'drawings',
    children: [...drawingRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard, EstimatesGuard, PhysicalDrawingsGuard],
    resolve: [DrawingsResolver],
    data: {
      estimatesGuard: { redirectTo: 'estimates' },
      menuType: HcuiMenuType.Estimates,
      menuItemIds: ['menuDrawings'],
    },
  },
  {
    path: 'takeoff-options',
    component: TakeoffOptionsComponent,
    canActivate: [MepAuthenticateGuard, AccessGuard, FeatureFlagGuard, EstimatesGuard],
    data: {
      featureFlagGuard: { name: 'TruEst_LC_DrawingList', redirectTo: '', useDefaultRedirect: true },
      estimatesGuard: { redirectTo: 'estimates' },
      menuType: HcuiMenuType.Estimates,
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
      context: 'TENANT',
      featureFlagGuard: { name: 'TruEst_Hide_Systems', redirectTo: '', useDefaultRedirect: true },
      estimatesGuard: { redirectTo: 'estimates' },
      menuType: HcuiMenuType.Estimates,
      menuItemIds: ['menuSystems'],
    },
  },
  {
    path: 'closeout',
    children: [...closeoutRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard, EstimatesGuard, ScheduleItemsSavingGuard],
    resolve: {
      equipments: EquipmentResolverService,
      generalexpenses: GeneralExpenseResolverService,
      labors: LaborResolverService,
      subs: SubResolverService,
    },
    data: {
      estimatesGuard: { redirectTo: 'estimates' },
      menuType: HcuiMenuType.Estimates,
      menuItemIds: ['menuCloseout'],
    },
  },
  {
    path: 'estimate-closeout',
    children: [...estimateCloseoutRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard, EstimatesGuard, ScheduleItemsSavingGuard],
    data: { estimatesGuard: { redirectTo: 'estimates' }, menuType: HcuiMenuType.Estimates },
  },
  {
    path: 'adminpicklist',
    children: adminpicklistRoutes,
    canActivate: [MepAuthenticateGuard, TheronGuard, AccessGuard],
    resolve: {
      systems: SystemsResolver,
      manufacturers: ManufacturersResolveService,
      allpicklists: AllpicklistsResolveService,
    },
    data: { context: 'SEED' },
  },
  {
    path: 'licenseExpired',
    component: LicenseExpiredComponent,
    data: {
      topBarElements: <TopBarElements>{
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
        isSettingsCogHidden: true,
        isMenuIconAndEstimateNameHidden: true,
        isEstimateIconLinkActive: false,
      },
      isSidebarShown: false,
    },
  },
  {
    path: 'uicommon',
    children: [...uiCommonRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard, EstimatesGuard],
    data: { estimatesGuard: { redirectTo: 'estimates' } },
  },
  {
    path: 'contacts',
    children: [...contactsFeatureRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard],
    data: {
      menuType: HcuiMenuType.Home,
      menuItemIds: ['menuContacts'],
      shouldChangeExpanded: true,
    },
  },
  {
    path: 'sites',
    children: [...sharedSitesFeatureRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard],
    data: {
      menuType: HcuiMenuType.Home,
      menuItemIds: ['menuSites'],
      shouldChangeExpanded: true,
    },
  },
  {
    path: 'settings',
    loadChildren: () =>
      import('@hcworkspace/shared/user-settings/feature').then((m) => m.SharedUserSettingsFeatureModule),
    data: {
      featureFlagGuard: { name: 'TruEst_LC_Settings', redirectTo: '', useDefaultRedirect: true },
      topBarElements: <TopBarElements>{
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: true,
        isGainsightHidden: false,
        isUserSettingsHidden: false,
      },
      isSidebarShown: false,
    },
    canActivate: [MepAuthenticateGuard, AccessGuard, FeatureFlagGuard],
  },
  {
    path: 'attachments',
    component: AttachmentsComponent,
    pathMatch: 'full',
    canActivate: [MepAuthenticateGuard, AccessGuard, EstimatesProjectGuard],
    data: {
      menuType: HcuiMenuType.Projects,
      menuItemIds: ['menuAttachments'],
    },
  },
  {
    path: '',
    component: McaaUserSettingComponent,
    outlet: 'mep-user-settings-menu-custom-content',
  },
];

@NgModule({
  providers: [RedirectGuard, EstimatesGuard, PhysicalDrawingsGuard, EstimateSetupPhysicalDrawingGuard],
  declarations: [RedirectGuard],
  imports: [RouterModule.forRoot(appRoutes, { scrollPositionRestoration: 'enabled' })],
  exports: [RouterModule],
})
export class AppRoutingModule {}
