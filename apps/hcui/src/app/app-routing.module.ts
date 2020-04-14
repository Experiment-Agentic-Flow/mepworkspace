import { ApierrorComponent } from './apierror/apierror.component';
import { EquipmentResolverService, GeneralExpenseResolverService, LaborResolverService, SubResolverService, BreakdownResolverService } from '@hcworkspace/closeout';
import { NgModule } from '@angular/core';
import { RouterModule, Routes, Route } from '@angular/router';
import { estimatesRoutes, EstimateNameComponent } from '@hcworkspace/estimates';
import { LicenseErrorsComponent, MepCustomerComponent, MepcustomerGuard, MepEmsLicenseGuard } from '@hcworkspace/meplicense';
import { MepFeatureGuard } from '@hcworkspace/mepfeature';
import { TheronGuard, EulaComponent, EulaGuardService, RegionSelectionComponent } from '@hcworkspace/authenticate';
import { takeoffRoutes, DetachedTicksheetComponent } from '@hcworkspace/takeoff';
import { drawingRoutes } from '@hcworkspace/drawings';
import { picklistRoutes } from '@hcworkspace/picklist';
import { EstimatesGuard } from '@hcworkspace/estimates'
import { closeoutRoutes } from '@hcworkspace/closeout';
import { summaryRoutes } from '@hcworkspace/summary';
import { adminpicklistRoutes, ManufacturersResolveService, AllpicklistsResolveService } from '@hcworkspace/adminpicklist';
import { TakeoffResolverService } from '@hcworkspace/persist';
import { SystemsResolverService, SystemsetupestimateResolveService, PicklistsetupestimateResolveService } from '@hcworkspace/share';
import { uiCommonRoutes } from '@hcworkspace/ui-common';
import { McaaAuthenticationComponent } from 'libs/authenticate/src/lib/mcaa-authentication/mcaa-authentication.component';
import { LoginComponent, MepAuthGuard } from '@hcworkspace/mepauthenticate';
import { EstimateSetupComponent } from './estimate-setup/estimate-setup.component';
import { scheduleItemsRoutes, UnassignedScheduleItemsGuard, ScheduleItemsSavingGuard } from '@hcworkspace/schedule-items'
import { EstimateSetupPhysicalDrawingGuard } from './services/guards/estimate-setup-physical-drawings.guard';
import { DrawingsResolverService } from './services/resolvers/drawings-resolver.service';
import { PhysicalDrawingsGuard } from './services/guards/physical.drawings.guard';
import { RedirectGuard } from './services/guards/redirect.guard';
import { ItemManagerGuard } from 'libs/item-manager/src/lib/services/item-manager.guard';
import { ItemManagerComponent } from 'libs/item-manager/src/lib/containers/item-manager/item-manager.component';
import { TakeoffListsContentComponent } from 'libs/item-manager/src/lib/components/takeoff-lists/takeoff-lists-content/takeoff-lists-content.component';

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
    { path: 'mcaaauthentication', component: McaaAuthenticationComponent, canActivate: [MepAuthGuard, EulaGuardService] },
    { path: 'mcaareload', component: McaaAuthenticationComponent, canActivate: [MepAuthGuard, EulaGuardService] },
    { path: 'apiError', component: ApierrorComponent },
    { path: 'login/:code', component: LoginComponent },
    { path: 'estimates', children: [...estimatesRoutes] },
    { 
        path: 'itemmanager', // This path is so we can have an empty itemmanager path and use the same path (directly below)
        redirectTo: 'itemmanager/',
        pathMatch: 'full'
    },
    { 
        path: 'itemmanager/takeofflists', // This path is so we can have an empty itemmanager path and use the same path (directly below)
        component: TakeoffListsContentComponent,
    },
    {   
        path: 'itemmanager/:folderId', 
        component: ItemManagerComponent,
        canActivate: [MepFeatureGuard, ItemManagerGuard] 
    },
    {   
        path: 'itemmanager/lists/:listId', 
        component: ItemManagerComponent,
        canActivate: [MepFeatureGuard, ItemManagerGuard]
    },
    {
        path: 'estimate-setup',
        children: [...estimateSetupRoutes, estimateNameRoute],
        canActivate: [MepEmsLicenseGuard, MepFeatureGuard, EstimatesGuard]
    },
    {
        path: 'takeoff', children: [...takeoffRoutes, estimateNameRoute, estimateNameMenu], canActivate: [MepAuthGuard, EulaGuardService, MepcustomerGuard, MepEmsLicenseGuard, MepFeatureGuard, EstimatesGuard, UnassignedScheduleItemsGuard, ScheduleItemsSavingGuard],
        resolve: { TakeoffResolverService }
    },
    {
        path: 'ticksheet', component: DetachedTicksheetComponent,
        canActivate: [MepAuthGuard, EulaGuardService, EstimatesGuard, UnassignedScheduleItemsGuard, ScheduleItemsSavingGuard],
        resolve: { TakeoffResolverService }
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
        path: 'systems', children: [...picklistRoutes, estimateNameRoute], canActivate: [MepAuthGuard, EulaGuardService, MepEmsLicenseGuard, MepFeatureGuard, EstimatesGuard],
        resolve: {
            systemsetupestimate: SystemsetupestimateResolveService,
            systemsetuppicklisttenantestimate: PicklistsetupestimateResolveService
        },
        data: { context: 'TENANT' }
    },
    {
        path: 'closeout', children: [...closeoutRoutes, estimateNameRoute], canActivate: [MepAuthGuard, EulaGuardService, MepcustomerGuard, MepEmsLicenseGuard, MepFeatureGuard, EstimatesGuard, ScheduleItemsSavingGuard],
        resolve: {
            equipments: EquipmentResolverService,
            generalexpenses: GeneralExpenseResolverService,
            labors: LaborResolverService,
            subs: SubResolverService,
            breakdown: BreakdownResolverService
        },
    },
    {
        path: 'adminpicklist', children: adminpicklistRoutes, canActivate: [MepAuthGuard, TheronGuard, MepcustomerGuard],
        resolve: {
            systems: SystemsResolverService,
            manufacturers: ManufacturersResolveService,
            allpicklists: AllpicklistsResolveService
        },
        data: { context: 'SEED' }
    },
    { path: 'licenseError', component: LicenseErrorsComponent },
    { path: 'uicommon', children: [...uiCommonRoutes, estimateNameRoute], canActivate: [MepAuthGuard, EulaGuardService, MepEmsLicenseGuard, MepFeatureGuard, EstimatesGuard] },
];

@NgModule({
    providers: [RedirectGuard, EstimatesGuard, PhysicalDrawingsGuard, EstimateSetupPhysicalDrawingGuard],
    declarations: [RedirectGuard],
    imports: [RouterModule.forRoot(appRoutes, { scrollPositionRestoration: 'enabled' })],
    exports: [RouterModule]
})

export class AppRoutingModule {
}
