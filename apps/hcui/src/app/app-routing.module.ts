import { ApierrorComponent } from './apierror/apierror.component';
import {
  EquipmentResolverService,
  estimateCloseoutRoutes,
  GeneralExpenseResolverService,
  LaborResolverService,
  SubResolverService,
} from '@hcworkspace/hcui/closeout/feature';
import { NgModule } from '@angular/core';
import { RouterModule, Routes, Route } from '@angular/router';
import { estimatesRoutes, EstimateNameComponent, EstimateV1Guard } from '@hcworkspace/hcui/estimates/feature';
import { graphicalTakeoffRoutes } from '@hcworkspace/hcui/graphical-takeoff/feature';
import {
  MepCustomerComponent,
  CustomerResolverService,
  LicenseExpiredComponent,
} from '@hcworkspace/shared/mep-license/feature';
import { takeoffRoutes, ticksheetRoutes, TakeoffResolverService, TakeoffGuard } from '@hcworkspace/takeoff';
import { drawingRoutes, DrawingsResolver } from '@hcworkspace/hcui/drawings/feature';
import { EstimatesGuard } from '@hcworkspace/hcui/estimates/feature';
import { closeoutRoutes } from '@hcworkspace/hcui/closeout/feature';
import { summaryRoutes } from '@hcworkspace/hcui/summary/feature';
import {
  adminpicklistRoutes,
  ManufacturersResolveService,
  AllpicklistsResolveService,
  SystemsResolver,
  TheronGuard,
} from '@hcworkspace/hcui/adminpicklist';
import { uiCommonRoutes } from '@hcworkspace/ui-common';
import { EstimateSetupComponent } from './estimate-setup/estimate-setup.component';
import {
  scheduleItemsRoutes,
  UnassignedScheduleItemsGuard,
  ScheduleItemsSavingGuard,
} from '@hcworkspace/schedule-items';
import { EstimateSetupPhysicalDrawingGuard } from './services/guards/estimate-setup-physical-drawings.guard';
import { PhysicalDrawingsGuard } from './services/guards/physical.drawings.guard';
import { RedirectGuard } from './services/guards/redirect.guard';
import { itemManagerRoutes } from '@hcworkspace/hcui/item-manager/feature';
import { RegionSelectionComponent } from '@hcworkspace/application-settings';
import { contactsFeatureRoutes, newContactPopupRoute } from '@hcworkspace/shared/contacts/feature';
import { sharedSitesFeatureRoutes } from '@hcworkspace/shared/sites/feature';
import {
  picklistRoutes,
  SystemSetupEstimateResolver,
  PicklistSetupEstimateResolver,
} from '@hcworkspace/hcui/picklist/feature';
import { estimateTakeoffRoutes, EstimateV2Guard } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { FeatureFlagGuard } from '@hcworkspace/utils-common';
import { HideSystemsGuard } from './services/guards/hide-systems.guard';
import { McaaAuthenticationComponent } from '@hcworkspace/hcui/mcaa/feature';
import { MepAuthenticateGuard, MepLoginAuthenticateGuard } from '@hcworkspace/shared/mep-authenticate/data-access';
import { AccessGuard } from './services/guards/access.guard';
import { WbsNodesResolverService } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { MenuType, TopBarElements } from '@hcworkspace/data-models/estimate-models';
import { ProjectsComponent } from '@hcworkspace/hcui/projects/feature';
import { AttachmentsComponent } from '@hcworkspace/hcui/attachments/feature';
import { DistributorManagementComponent } from '@hcworkspace/shared/distributor-management/feature';
import { TakeoffOptionsComponent } from '@hcworkspace/hcui/drawings/feature';

const estimateNameRoute: Route = { path: '', outlet: 'nav-center', component: EstimateNameComponent };
const estimateNameMenu: Route = { path: '', outlet: 'estimate-name', component: EstimateNameComponent };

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
        children: [...drawingRoutes, estimateNameRoute],
        canActivate: [EstimateSetupPhysicalDrawingGuard],
        resolve: [DrawingsResolver],
      },
      {
        path: 'systems',
        children: [...picklistRoutes, estimateNameRoute],
        resolve: {
          systemsetupestimate: SystemSetupEstimateResolver,
          systemsetuppicklisttenantestimate: PicklistSetupEstimateResolver,
        },
        canActivate: [FeatureFlagGuard, HideSystemsGuard],
        data: { context: 'TENANT', featureFlagGuard: { name: 'TruEst_Hide_Systems', redirectTo: '', useDefaultRedirect: true } },
      },
      {
        path: 'scheduleitems',
        children: [...scheduleItemsRoutes, estimateNameRoute],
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
        isGainsightIconHidden: true,
        isSettingsCogHidden: true,
        isMenuIconAndEstimateNameHidden: true,
        isUserSettingsHidden: true,
        isEstimateIconLinkActive: false,
      },
    },
  },
  { path: 'login', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  {
    path: 'eula',
    loadChildren: () =>
      import('@hcworkspace/shared/terms-of-service/feature').then((m) => m.SharedTermsOfServiceFeatureModule),
    data: {
      topBarElements: <TopBarElements>{
        isGainsightIconHidden: true,
        isSettingsCogHidden: true,
        isMenuIconAndEstimateNameHidden: true,
        isUserSettingsHidden: true,
        isEstimateIconLinkActive: false,
      },
    },
  },
  {
    path: 'region',
    component: RegionSelectionComponent,
    canActivate: [MepAuthenticateGuard],
    data: {
      topBarElements: <TopBarElements>{
        isGainsightIconHidden: true,
        isSettingsCogHidden: true,
        isMenuIconAndEstimateNameHidden: true,
        isUserSettingsHidden: false,
        isEstimateIconLinkActive: true,
      },
    },
  },
  {
    path: 'companysettings',
    component: RegionSelectionComponent,
    canActivate: [MepAuthenticateGuard],
    data: {
      topBarElements: <TopBarElements>{
        isGainsightIconHidden: false,
        isSettingsCogHidden: false,
        isMenuIconAndEstimateNameHidden: true,
        isUserSettingsHidden: false,
        isEstimateIconLinkActive: true,
      },
    },
  },
  {
    path: 'mcaaauthentication',
    component: McaaAuthenticationComponent,
    canActivate: [MepAuthenticateGuard, AccessGuard],
    data: {
      menuType: MenuType.Home,
    },
  },
  { path: 'mcaareload', component: McaaAuthenticationComponent, canActivate: [MepAuthenticateGuard, AccessGuard] },
  {
    path: 'apiError',
    component: ApierrorComponent,
    data: {
      topBarElements: <TopBarElements>{
        isGainsightIconHidden: true,
        isSettingsCogHidden: true,
        isMenuIconAndEstimateNameHidden: true,
        isUserSettingsHidden: false,
        isEstimateIconLinkActive: true,
      },
    },
  },
  { path: 'login/:code', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  {
    path: 'estimates',
    children: [...estimatesRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard],
    data: {
      menuType: MenuType.Projects,
    },
  },
  {
    path: 'projects',
    component: ProjectsComponent,
    pathMatch: 'full',
    canActivate: [MepAuthenticateGuard, AccessGuard, FeatureFlagGuard],
    data: {
      featureFlagGuard: { name: 'TruEst_Projects', redirectTo: '', useDefaultRedirect: true },
      menuType: MenuType.Home,
    },
  },
  {
    path: 'mycontent',
    children: [...itemManagerRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard],
    data: {
      myContentGuard: { redirectTo: 'estimates' },
      menuType: MenuType.Home,
    },
  },
  {
    path: 'mydistributors',
    component: DistributorManagementComponent,
    canActivate: [MepAuthenticateGuard, AccessGuard, FeatureFlagGuard],
    data: {
      featureFlagGuard: { name: 'CX_Distributor_Management', redirectTo: '', useDefaultRedirect: true },
      menuType: MenuType.Home,
    },
  },
  {
    path: 'favorites',
    redirectTo: 'mycontent/favorites',
    pathMatch: 'full',
    canActivate: [MepAuthenticateGuard, AccessGuard, FeatureFlagGuard],
    data: { featureFlagGuard: { name: 'TruEst_TakeoffListMgmt', redirectTo: '', useDefaultRedirect: true } },
  },
  {
    path: 'estimate-setup',
    children: [...estimateSetupRoutes, estimateNameRoute],
    canActivate: [MepAuthenticateGuard, AccessGuard, EstimatesGuard],
    data: {
      estimatesGuard: { redirectTo: 'estimates' },
      menuType: MenuType.Estimates,
    },
  },
  {
    path: 'takeoff',
    children: [...takeoffRoutes, estimateNameRoute, estimateNameMenu],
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
      menuType: MenuType.Estimates,
    },
  },
  {
    path: 'ticksheet',
    children: [...ticksheetRoutes, estimateNameRoute, estimateNameMenu],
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
      menuType: MenuType.Estimates,
    },
  },
  {
    path: 'estimate-takeoff',
    children: [...estimateTakeoffRoutes, estimateNameRoute, estimateNameMenu],
    canActivate: [FeatureFlagGuard, EstimatesGuard, EstimateV2Guard, MepAuthenticateGuard, AccessGuard],
    data: {
      featureFlagGuard: { name: 'TruEst_NewTakeoff', redirectTo: '', useDefaultRedirect: true },
      estimatesGuard: { redirectTo: 'estimates' },
      estimateV2Guard: {
        routeOldTicksheet: 'ticksheet',
        routeOldTakeoff: 'takeoff',
        routeEstimateTakeoff: 'estimate-takeoff/audit-trail',
        routeGraphicalTakeoff: 'graphical-takeoff',
      },
      menuType: MenuType.Estimates,
    },
    resolve: { WbsNodesResolverService },
  },
  {
    path: 'graphical-takeoff',
    children: [...graphicalTakeoffRoutes, estimateNameRoute, estimateNameMenu],
    canActivate: [FeatureFlagGuard, EstimatesGuard, EstimateV2Guard, MepAuthenticateGuard, AccessGuard],
    data: {
      featureFlagGuard: { name: 'TruEst_NewTakeoff', redirectTo: '', useDefaultRedirect: true },
      estimatesGuard: { redirectTo: 'estimates' },
      estimateV2Guard: {
        routeOldTicksheet: 'ticksheet',
        routeOldTakeoff: 'takeoff',
        routeEstimateTakeoff: 'estimate-takeoff/audit-trail',
        routeGraphicalTakeoff: 'graphical-takeoff',
      },
      menuType: MenuType.Estimates,
    },
    resolve: { WbsNodesResolverService },
  },
  {
    path: 'summary',
    children: [...summaryRoutes, estimateNameRoute],
    canActivate: [MepAuthenticateGuard, AccessGuard, EstimatesGuard, ScheduleItemsSavingGuard],
    data: { estimatesGuard: { redirectTo: 'estimates' }, menuType: MenuType.Estimates },
  },
  newContactPopupRoute,
  {
    path: 'drawings',
    children: [...drawingRoutes, estimateNameRoute],
    canActivate: [MepAuthenticateGuard, AccessGuard, EstimatesGuard, PhysicalDrawingsGuard],
    resolve: [DrawingsResolver],
    data: {
      estimatesGuard: { redirectTo: 'estimates' },
      menuType: MenuType.Estimates,
    },
  },
  {
    path: 'takeoff-options', component: TakeoffOptionsComponent,
    canActivate: [MepAuthenticateGuard, AccessGuard, FeatureFlagGuard, EstimatesGuard],
    resolve: [DrawingsResolver],
    data: {
      featureFlagGuard: { name: 'TruEst_LC_DrawingList', redirectTo: '', useDefaultRedirect: true },
      estimatesGuard: { redirectTo: 'estimates' },
      menuType: MenuType.Estimates,
    },
  },
  { path: 'picklist', redirectTo: '/systems' },
  {
    path: 'systems',
    children: [...picklistRoutes, estimateNameRoute],
    canActivate: [MepAuthenticateGuard, AccessGuard, EstimatesGuard, FeatureFlagGuard, HideSystemsGuard],
    resolve: {
      systemsetupestimate: SystemSetupEstimateResolver,
      systemsetuppicklisttenantestimate: PicklistSetupEstimateResolver,
    },
    data: {
      context: 'TENANT',
      featureFlagGuard: { name: 'TruEst_Hide_Systems', redirectTo: '', useDefaultRedirect: true },
      estimatesGuard: { redirectTo: 'estimates' },
      menuType: MenuType.Estimates,
    },
  },
  {
    path: 'closeout',
    children: [...closeoutRoutes, estimateNameRoute],
    canActivate: [MepAuthenticateGuard, AccessGuard, EstimatesGuard, ScheduleItemsSavingGuard],
    resolve: {
      equipments: EquipmentResolverService,
      generalexpenses: GeneralExpenseResolverService,
      labors: LaborResolverService,
      subs: SubResolverService,
    },
    data: { estimatesGuard: { redirectTo: 'estimates' }, menuType: MenuType.Estimates },
  },
  {
    path: 'estimate-closeout',
    children: [...estimateCloseoutRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard, EstimatesGuard, ScheduleItemsSavingGuard],
    data: { estimatesGuard: { redirectTo: 'estimates' }, menuType: MenuType.Estimates },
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
  { path: 'licenseExpired', component: LicenseExpiredComponent },
  {
    path: 'uicommon',
    children: [...uiCommonRoutes, estimateNameRoute],
    canActivate: [MepAuthenticateGuard, AccessGuard, EstimatesGuard],
    data: { estimatesGuard: { redirectTo: 'estimates' } },
  },
  {
    path: 'contacts',
    children: [...contactsFeatureRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard],
    data: {
      menuType: MenuType.Home,
    },
  },
  {
    path: 'sites',
    children: [...sharedSitesFeatureRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard],
    data: {
      menuType: MenuType.Home,
    },
  },
  {
    path: 'settings',
    loadChildren: () =>
      import('@hcworkspace/shared/user-settings/feature').then((m) => m.SharedUserSettingsFeatureModule),
      data: {
        featureFlagGuard: { name: 'TruEst_LC_Settings', redirectTo: '', useDefaultRedirect: true },
        topBarElements: <TopBarElements>{
          isGainsightIconHidden: false,
          isSettingsCogHidden: false,
          isMenuIconAndEstimateNameHidden: true,
          isUserSettingsHidden: false,
          isEstimateIconLinkActive: true,
        }
      },
    canActivate: [MepAuthenticateGuard, AccessGuard, FeatureFlagGuard],
  },
  {
    path: 'attachments',
    component: AttachmentsComponent,
    pathMatch: 'full',
    canActivate: [MepAuthenticateGuard, AccessGuard, FeatureFlagGuard],
    data: {
      featureFlagGuard: { name: 'TruEst_ProjectAttachments', redirectTo: '', useDefaultRedirect: true },
      menuType: MenuType.Projects,
    },
  },
];

@NgModule({
  providers: [RedirectGuard, EstimatesGuard, PhysicalDrawingsGuard, EstimateSetupPhysicalDrawingGuard],
  declarations: [RedirectGuard],
  imports: [RouterModule.forRoot(appRoutes, { scrollPositionRestoration: 'enabled' })],
  exports: [RouterModule],
})
export class AppRoutingModule {}
