import { ApierrorComponent } from './apierror/apierror.component';
import { EquipmentResolverService, GeneralExpenseResolverService, LaborResolverService, SubResolverService } from '@hcworkspace/hcui/closeout/feature';
import { NgModule } from '@angular/core';
import { RouterModule, Routes, Route } from '@angular/router';
import { estimatesRoutes, EstimateNameComponent } from '@hcworkspace/hcui/estimates/feature';
import { LicenseErrorsComponent, MepCustomerComponent, AccessGuard, CustomerResolverService } from '@hcworkspace/meplicense';
import { TheronGuard, McaaAuthenticationComponent } from '@hcworkspace/authenticate';
import { takeoffRoutes, ticksheetRoutes, TakeoffResolverService } from '@hcworkspace/takeoff';
import { drawingRoutes, DrawingsResolverService } from '@hcworkspace/hcui/drawings/feature';
import { EstimatesGuard } from '@hcworkspace/hcui/estimates/feature';
import { closeoutRoutes } from '@hcworkspace/hcui/closeout/feature';
import { summaryRoutes } from '@hcworkspace/summary';
import { adminpicklistRoutes, ManufacturersResolveService, AllpicklistsResolveService } from '@hcworkspace/adminpicklist';
import { SystemsResolverService, SystemsetupestimateResolveService, PicklistsetupestimateResolveService } from '@hcworkspace/share';
import { uiCommonRoutes } from '@hcworkspace/ui-common';
import { LoginComponent, MepAuthGuard } from '@hcworkspace/mepauthenticate';
import { EstimateSetupComponent } from './estimate-setup/estimate-setup.component';
import { scheduleItemsRoutes, UnassignedScheduleItemsGuard, ScheduleItemsSavingGuard } from '@hcworkspace/schedule-items'
import { EstimateSetupPhysicalDrawingGuard } from './services/guards/estimate-setup-physical-drawings.guard';
import { PhysicalDrawingsGuard } from './services/guards/physical.drawings.guard';
import { RedirectGuard } from './services/guards/redirect.guard';
import { itemManagerRoutes } from '@hcworkspace/hcui/item-manager/feature';
import { RegionSelectionComponent } from '@hcworkspace/application-settings';
import { contactsFeatureRoutes} from '@hcworkspace/contacts/feature';
import { picklistRoutes } from '@hcworkspace/hcui/picklist/feature';
import { estimateTakeoffRoutes } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { TermsGuardService } from '@hcworkspace/shared/terms-of-service/data-access';
import { FeatureFlagGuard } from '@hcworkspace/utils-common';
import { HideSystemsGuard } from './services/guards/hide-systems.guard';

const estimateNameRoute: Route = { path: '', outlet: 'nav-center', component: EstimateNameComponent };
const estimateNameMenu: Route = { path: '', outlet: 'estimate-name', component: EstimateNameComponent };

const estimateSetupRoutes: Route[] = [
    {
        path: '', component: EstimateSetupComponent,
        children: [
            {
                path: '',
                redirectTo: 'drawings',
                pathMatch: 'full'
            },
            {
                path: 'drawings',
                children: [...drawingRoutes, estimateNameRoute],
                canActivate: [EstimateSetupPhysicalDrawingGuard],
                resolve: [DrawingsResolverService]
            },
            {
                path: 'systems', children: [...picklistRoutes, estimateNameRoute],
                resolve: {
                    systemsetupestimate: SystemsetupestimateResolveService,
                    systemsetuppicklisttenantestimate: PicklistsetupestimateResolveService
                },
                canActivate: [FeatureFlagGuard, HideSystemsGuard],
                data: { context: 'TENANT', featureFlagGuard: { name: 'TruEst_Hide_Systems', redirectTo: 'estimates' }}
            },
            {
                path: 'scheduleitems',
                children: [...scheduleItemsRoutes, estimateNameRoute]
            }

        ], canActivate: [AccessGuard, EstimatesGuard]
    }]

const appRoutes: Routes = [
    { path: 'externalRedirect', component: RedirectGuard, canActivate: [RedirectGuard] },
    { path: 'customers', component: MepCustomerComponent, canActivate: [MepAuthGuard], resolve: { CustomerResolverService } },
    { path: '', children: [...estimatesRoutes] },
    { path: 'login', component: LoginComponent },
    {
      path: 'eula',
      loadChildren: () => import('@hcworkspace/shared/terms-of-service/feature').then(m=> m.SharedTermsOfServiceFeatureModule)
    },
    { path: 'region', component: RegionSelectionComponent, canActivate: [MepAuthGuard] },
    { path: 'companysettings', component: RegionSelectionComponent, canActivate:[MepAuthGuard]},
    { path: 'mcaaauthentication', component: McaaAuthenticationComponent, canActivate: [MepAuthGuard, TermsGuardService] },
    { path: 'mcaareload', component: McaaAuthenticationComponent, canActivate: [MepAuthGuard, TermsGuardService] },
    { path: 'apiError', component: ApierrorComponent },
    { path: 'login/:code', component: LoginComponent },
    { path: 'estimates', children: [...estimatesRoutes] },
    {
        path: 'mycontent',
        children: [...itemManagerRoutes],
        canActivate: [FeatureFlagGuard],
        data: { featureFlagGuard: { name: 'TRUEST_ITEMMANAGER', redirectTo: 'estimates' }}
    },
    {
        path: 'takeofflists',
        redirectTo: 'mycontent/takeofflists',
        pathMatch: 'full',
        canActivate: [FeatureFlagGuard],
        data: { featureFlagGuard: { name: 'TruEst_TakeoffListMgmt', redirectTo: 'estimates' } }
    },
    {
        path: 'estimate-setup',
        children: [...estimateSetupRoutes, estimateNameRoute],
        canActivate: [AccessGuard, EstimatesGuard],
        data: { estimatesGuard: { redirectTo: 'estimates' }}
    },
    {
        path: 'takeoff',
        children: [...takeoffRoutes, estimateNameRoute, estimateNameMenu],
        canActivate: [MepAuthGuard, TermsGuardService, AccessGuard, EstimatesGuard, UnassignedScheduleItemsGuard, ScheduleItemsSavingGuard],
        resolve: { TakeoffResolverService },
        data: { estimatesGuard: { redirectTo: 'estimates' }}
    },
    {
        path: 'ticksheet',
        children: [...ticksheetRoutes, estimateNameRoute, estimateNameMenu],
        canActivate: [MepAuthGuard, TermsGuardService, EstimatesGuard, UnassignedScheduleItemsGuard, ScheduleItemsSavingGuard],
        resolve: { TakeoffResolverService },
        data: { estimatesGuard: { redirectTo: 'estimates' }}
    },
    {
      path: 'estimate-takeoff',
      children: [...estimateTakeoffRoutes],
      canActivate: [FeatureFlagGuard, EstimatesGuard],
      data: { featureFlagGuard: { name: 'TruEst_NewTakeoff', redirectTo: 'estimates' }, estimatesGuard: { redirectTo: 'estimates' }}
    },
    { path: 'summary', children: [...summaryRoutes, estimateNameRoute], canActivate: [AccessGuard, EstimatesGuard, ScheduleItemsSavingGuard], data: { estimatesGuard: { redirectTo: 'estimates' }} },
    {
        path: 'drawings',
        children: [...drawingRoutes, estimateNameRoute],
        canActivate: [MepAuthGuard, TermsGuardService, AccessGuard, EstimatesGuard, PhysicalDrawingsGuard],
        resolve: [DrawingsResolverService],
        data: { estimatesGuard: { redirectTo: 'estimates' }}
    },
    { path: 'picklist', redirectTo: '/systems' },
    {
        path: 'systems', children: [...picklistRoutes, estimateNameRoute],
        canActivate: [MepAuthGuard, TermsGuardService, AccessGuard, EstimatesGuard, FeatureFlagGuard, HideSystemsGuard],
        resolve: {
            systemsetupestimate: SystemsetupestimateResolveService,
            systemsetuppicklisttenantestimate: PicklistsetupestimateResolveService
        },
        data: { context: 'TENANT', featureFlagGuard: { name: 'TruEst_Hide_Systems', redirectTo: 'estimates'}, estimatesGuard: { redirectTo: 'estimates' }}
    },
    {
        path: 'closeout', children: [...closeoutRoutes, estimateNameRoute],
        canActivate: [MepAuthGuard, TermsGuardService, AccessGuard, EstimatesGuard, ScheduleItemsSavingGuard],
        resolve: {
            equipments: EquipmentResolverService,
            generalexpenses: GeneralExpenseResolverService,
            labors: LaborResolverService,
            subs: SubResolverService
        },
        data: { estimatesGuard: { redirectTo: 'estimates' }}
    },
    {
        path: 'adminpicklist', children: adminpicklistRoutes,
        canActivate: [MepAuthGuard, TheronGuard, AccessGuard],
        resolve: {
            systems: SystemsResolverService,
            manufacturers: ManufacturersResolveService,
            allpicklists: AllpicklistsResolveService
        },
        data: { context: 'SEED' }
    },
    { path: 'licenseError', component: LicenseErrorsComponent },
    { path: 'uicommon', children: [...uiCommonRoutes, estimateNameRoute],
    canActivate: [MepAuthGuard, TermsGuardService, AccessGuard, EstimatesGuard],
    data: { estimatesGuard: { redirectTo: 'estimates' }} },
    {
        path: 'contacts',
        children: [...contactsFeatureRoutes],
        canActivate: [MepAuthGuard, TermsGuardService, AccessGuard],
    }
];

@NgModule({
    providers: [RedirectGuard, EstimatesGuard, PhysicalDrawingsGuard, EstimateSetupPhysicalDrawingGuard],
    declarations: [RedirectGuard],
    imports: [RouterModule.forRoot(appRoutes, { scrollPositionRestoration: 'enabled' })],
    exports: [RouterModule]
})

export class AppRoutingModule {}
