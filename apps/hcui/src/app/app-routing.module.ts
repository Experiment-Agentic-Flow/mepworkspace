import { estimateTakeoffRoutes } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { favoriteTakeoffRoutes } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { ApierrorComponent } from './apierror/apierror.component';
import { EquipmentResolverService, GeneralExpenseResolverService, LaborResolverService, SubResolverService } from '@hcworkspace/closeout';
import { NgModule } from '@angular/core';
import { RouterModule, Routes, Route } from '@angular/router';
import { estimatesRoutes, EstimateNameComponent } from '@hcworkspace/hcui/estimates/feature';
import { LicenseErrorsComponent, MepCustomerComponent, MepcustomerGuard, MepEmsLicenseGuard } from '@hcworkspace/meplicense';
import { MepFeatureGuard } from '@hcworkspace/mepfeature';
import { TheronGuard, EulaComponent, EulaGuardService, McaaAuthenticationComponent } from '@hcworkspace/authenticate';
import { takeoffRoutes, ticksheetRoutes, TakeoffResolverService } from '@hcworkspace/takeoff';
import { drawingRoutes } from '@hcworkspace/drawings';
import { EstimatesGuard } from '@hcworkspace/hcui/estimates/feature';
import { closeoutRoutes } from '@hcworkspace/closeout';
import { summaryRoutes } from '@hcworkspace/summary';
import { adminpicklistRoutes, ManufacturersResolveService, AllpicklistsResolveService } from '@hcworkspace/adminpicklist';
import { SystemsResolverService, SystemsetupestimateResolveService, PicklistsetupestimateResolveService } from '@hcworkspace/share';
import { uiCommonRoutes } from '@hcworkspace/ui-common';
import { LoginComponent, MepAuthGuard } from '@hcworkspace/mepauthenticate';
import { EstimateSetupComponent } from './estimate-setup/estimate-setup.component';
import { scheduleItemsRoutes, UnassignedScheduleItemsGuard, ScheduleItemsSavingGuard } from '@hcworkspace/schedule-items'
import { EstimateSetupPhysicalDrawingGuard } from './services/guards/estimate-setup-physical-drawings.guard';
import { DrawingsResolverService } from './services/resolvers/drawings-resolver.service';
import { PhysicalDrawingsGuard } from './services/guards/physical.drawings.guard';
import { RedirectGuard } from './services/guards/redirect.guard';
import { itemManagerRoutes, ItemManagerGuard, TakeoffListManagementGuard } from '@hcworkspace/item-manager';
import { RegionSelectionComponent } from '@hcworkspace/application-settings';
<<<<<<< HEAD
import { contactsFeatureRoutes} from '@hcworkspace/contacts/feature';
=======
import { picklistRoutes } from '@hcworkspace/hcui/picklist/feature';
import { FullscreenTakeoffGuard } from '@hcworkspace/hcui/estimate-takeoff/data-access';
>>>>>>> develop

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
                data: { context: 'TENANT' }
            },
            {
                path: 'scheduleitems',
                children: [...scheduleItemsRoutes, estimateNameRoute]
            }

        ], canActivate: [MepEmsLicenseGuard, MepFeatureGuard, EstimatesGuard]
    }]

const appRoutes: Routes = [
    { path: 'externalRedirect', component: RedirectGuard, canActivate: [RedirectGuard] },
    { path: 'customers', component: MepCustomerComponent, canActivate: [MepAuthGuard, EulaGuardService] },
    { path: '', children: [...estimatesRoutes] },
    { path: 'login', component: LoginComponent },
    { path: 'eula', component: EulaComponent },
    { path: 'region', component: RegionSelectionComponent, canActivate: [MepAuthGuard] },
    { path: 'companysettings', component: RegionSelectionComponent, canActivate:[MepAuthGuard]},
    { path: 'mcaaauthentication', component: McaaAuthenticationComponent, canActivate: [MepAuthGuard, EulaGuardService] },
    { path: 'mcaareload', component: McaaAuthenticationComponent, canActivate: [MepAuthGuard, EulaGuardService] },
    { path: 'apiError', component: ApierrorComponent },
    { path: 'login/:code', component: LoginComponent },
    { path: 'estimates', children: [...estimatesRoutes] },
    {
        path: 'itemmanager',
        children: [...itemManagerRoutes],
        canActivate: [ItemManagerGuard]
    },
    {
        path: 'takeofflists',
        redirectTo: 'itemmanager/takeofflists',
        pathMatch: 'full',
        canActivate: [TakeoffListManagementGuard]
    },
    {
        path: 'estimate-setup',
        children: [...estimateSetupRoutes, estimateNameRoute],
        canActivate: [MepEmsLicenseGuard, MepFeatureGuard, EstimatesGuard]
    },
    {
        path: 'takeoff',
        children: [...takeoffRoutes, estimateNameRoute, estimateNameMenu],
        canActivate: [MepAuthGuard, EulaGuardService, MepcustomerGuard, MepEmsLicenseGuard, MepFeatureGuard, EstimatesGuard, UnassignedScheduleItemsGuard, ScheduleItemsSavingGuard],
        resolve: { TakeoffResolverService }
    },
    {
        path: 'ticksheet',
        children: [...ticksheetRoutes, estimateNameRoute, estimateNameMenu],
        canActivate: [MepAuthGuard, EulaGuardService, EstimatesGuard, UnassignedScheduleItemsGuard, ScheduleItemsSavingGuard],
        resolve: { TakeoffResolverService }
    },
    {
      path: 'estimate-takeoff',
      children: [...estimateTakeoffRoutes],
      canActivate: [FullscreenTakeoffGuard]
    },
    {
      path: 'favorites-takeoff',
      children: [...favoriteTakeoffRoutes],
      // redirectTo: 'estimate-takeoff/takeoff-favorites',
      canActivate: [FullscreenTakeoffGuard]
    },
    { path: 'summary', children: [...summaryRoutes, estimateNameRoute], canActivate: [MepEmsLicenseGuard, MepFeatureGuard, EstimatesGuard, ScheduleItemsSavingGuard] },
    {
        path: 'drawings',
        children: [...drawingRoutes, estimateNameRoute],
        canActivate: [MepAuthGuard, EulaGuardService, MepEmsLicenseGuard, MepFeatureGuard, EstimatesGuard, PhysicalDrawingsGuard],
        resolve: [DrawingsResolverService]
    },
    { path: 'picklist', redirectTo: '/systems' },
    {
        path: 'systems', children: [...picklistRoutes, estimateNameRoute],
        canActivate: [MepAuthGuard, EulaGuardService, MepEmsLicenseGuard, MepFeatureGuard, EstimatesGuard],
        resolve: {
            systemsetupestimate: SystemsetupestimateResolveService,
            systemsetuppicklisttenantestimate: PicklistsetupestimateResolveService
        },
        data: { context: 'TENANT' }
    },
    {
        path: 'closeout', children: [...closeoutRoutes, estimateNameRoute],
        canActivate: [MepAuthGuard, EulaGuardService, MepcustomerGuard, MepEmsLicenseGuard, MepFeatureGuard, EstimatesGuard, ScheduleItemsSavingGuard],
        resolve: {
            equipments: EquipmentResolverService,
            generalexpenses: GeneralExpenseResolverService,
            labors: LaborResolverService,
            subs: SubResolverService
        },
    },
    {
        path: 'adminpicklist', children: adminpicklistRoutes,
        canActivate: [MepAuthGuard, TheronGuard, MepcustomerGuard],
        resolve: {
            systems: SystemsResolverService,
            manufacturers: ManufacturersResolveService,
            allpicklists: AllpicklistsResolveService
        },
        data: { context: 'SEED' }
    },
    { path: 'licenseError', component: LicenseErrorsComponent },
    { path: 'uicommon', children: [...uiCommonRoutes, estimateNameRoute],
    canActivate: [MepAuthGuard, EulaGuardService, MepEmsLicenseGuard, MepFeatureGuard, EstimatesGuard] },
    {
        path: 'contacts',
        children: [...contactsFeatureRoutes],
        canActivate: [MepAuthGuard, EulaGuardService, MepEmsLicenseGuard, MepFeatureGuard]
    }
];

@NgModule({
    providers: [RedirectGuard, EstimatesGuard, PhysicalDrawingsGuard, EstimateSetupPhysicalDrawingGuard],
    declarations: [RedirectGuard],
    imports: [RouterModule.forRoot(appRoutes, { scrollPositionRestoration: 'enabled' })],
    exports: [RouterModule]
})

export class AppRoutingModule {
}
