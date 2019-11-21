import { ApierrorComponent } from './apierror/apierror.component';
import { EquipmentResolverService, GeneralExpenseResolverService, LaborResolverService, SubResolverService, BreakdownResolverService } from '@hcworkspace/closeout';
import { NgModule } from '@angular/core';
import { RouterModule, Routes, Route } from '@angular/router';
import { estimatesRoutes, EstimateNameComponent } from '@hcworkspace/estimates';
import { LicenseErrorsComponent, MepCustomerComponent, MepcustomerGuard, MepEmsLicenseGuard } from '@hcworkspace/meplicense';
import { MepFeatureGuard } from '@hcworkspace/mepfeature';
import { TheronGuard, EulaComponent, EulaGuardService } from '@hcworkspace/authenticate';
import { takeoffRoutes, DetachedTicksheetComponent } from '@hcworkspace/takeoff';
import { drawingRoutes } from '@hcworkspace/drawings';
import { picklistRoutes } from '@hcworkspace/picklist';
import { DrawingsResolverService } from './services/drawings-resolver.service';
import { RedirectGuard } from './services/redirect.guard';
import { EstimatesGuard } from '@hcworkspace/estimates'
import { closeoutRoutes } from '@hcworkspace/closeout';
import { summaryRoutes } from '@hcworkspace/summary';
import { adminpicklistRoutes, ManufacturersResolveService, AllpicklistsResolveService } from '@hcworkspace/adminpicklist';
import { TakeoffResolverService } from '@hcworkspace/persist';
import { SystemsResolverService, SystemsetupestimateResolveService, PicklistsetupestimateResolveService } from '@hcworkspace/share';
import { uiCommonRoutes } from '@hcworkspace/ui-common';
import { PhysicalDrawingsGuard } from './services/physical.drawings.guard';
import { McaaAuthenticationComponent } from 'libs/authenticate/src/lib/mcaa-authentication/mcaa-authentication.component';
import { LoginComponent, MepAuthGuard } from '@hcworkspace/mepauthenticate';
import { EstimateSetupComponent } from './estimate-setup/estimate-setup.component';
import { scheduleItemsRoutes } from 'libs/scheduleitems/src/lib/scheduleitems.module';

const estimateNameRoute: Route = { path: '', outlet: 'nav-center', component: EstimateNameComponent };
const estimateNameMenu: Route = { path: '', outlet: 'estimate-name', component: EstimateNameComponent };

const estimateSetupRoutes: Route[] =  [{ path: '', component: EstimateSetupComponent,
children:[
        { 
            path: '', 
            children: [...drawingRoutes, estimateNameRoute], 
            canActivate: [
                MepAuthGuard, EulaGuardService, MepEmsLicenseGuard, MepFeatureGuard, EstimatesGuard, PhysicalDrawingsGuard
            ], 
            resolve: [DrawingsResolverService] 
        },

        { 
            path: 'drawings', 
            children: [...drawingRoutes, estimateNameRoute], 
            canActivate: [
                MepAuthGuard, EulaGuardService, MepEmsLicenseGuard, MepFeatureGuard, EstimatesGuard, PhysicalDrawingsGuard
            ], 
            resolve: [DrawingsResolverService] 
        },
        {
            path: 'systems', children: [...picklistRoutes, estimateNameRoute], canActivate: [MepAuthGuard, EulaGuardService, MepEmsLicenseGuard, MepFeatureGuard, EstimatesGuard],
            resolve: {
                systemsetupestimate: SystemsetupestimateResolveService,
                systemsetuppicklisttenantestimate: PicklistsetupestimateResolveService
            },
            data: { context: 'TENANT' }
        },
        { 
            path: 'scheduleitems', 
            children: [...scheduleItemsRoutes, estimateNameRoute], 
            canActivate: [MepEmsLicenseGuard, MepFeatureGuard, EstimatesGuard] 
        }

], canActivate: [MepEmsLicenseGuard, MepFeatureGuard, EstimatesGuard] }]

const appRoutes: Routes = [
    { path: 'externalRedirect', component: RedirectGuard, canActivate: [RedirectGuard] },
    { path: 'customers', component: MepCustomerComponent, canActivate: [MepAuthGuard, EulaGuardService] },
    { path: '', children: [...estimatesRoutes] },
    { path: 'login', component: LoginComponent },
    { path: 'eula', component: EulaComponent },
    { path: 'mcaaauthentication', component: McaaAuthenticationComponent, canActivate: [MepAuthGuard, EulaGuardService] },
    { path: 'mcaareload', component: McaaAuthenticationComponent, canActivate: [MepAuthGuard, EulaGuardService] },
    { path: 'apiError', component: ApierrorComponent },
    { path: 'login/:code', component: LoginComponent },

    { path: 'estimates', children: [...estimatesRoutes] },

    { path: 'estimate-setup',  children: [...estimateSetupRoutes, estimateNameRoute],canActivate: [MepEmsLicenseGuard, MepFeatureGuard, EstimatesGuard] },

    {
        path: 'takeoff', children: [...takeoffRoutes, estimateNameRoute, estimateNameMenu], canActivate: [MepAuthGuard, EulaGuardService, MepcustomerGuard, MepEmsLicenseGuard, MepFeatureGuard, EstimatesGuard],
        resolve: { TakeoffResolverService }
    },

    {
        path: 'ticksheet', component: DetachedTicksheetComponent,
        canActivate: [MepAuthGuard, EulaGuardService, MepcustomerGuard, MepEmsLicenseGuard, EstimatesGuard],
        resolve: { TakeoffResolverService }
    },

    { path: 'summary', children: [...summaryRoutes, estimateNameRoute], canActivate: [MepEmsLicenseGuard, MepFeatureGuard, EstimatesGuard] },

    { path: 'drawings', children: [...drawingRoutes, estimateNameRoute], canActivate: [MepAuthGuard, EulaGuardService, MepEmsLicenseGuard, MepFeatureGuard, EstimatesGuard, PhysicalDrawingsGuard], resolve: [DrawingsResolverService] },
    {
        path: 'picklist', children: [...picklistRoutes, estimateNameRoute], canActivate: [MepAuthGuard, EulaGuardService, MepEmsLicenseGuard, MepFeatureGuard, EstimatesGuard],
        resolve: {
            systemsetupestimate: SystemsetupestimateResolveService,
            systemsetuppicklisttenantestimate: PicklistsetupestimateResolveService
        },
        data: { context: 'TENANT' }
    },
    {
        path: 'closeout', children: [...closeoutRoutes, estimateNameRoute], canActivate: [MepAuthGuard, EulaGuardService, MepcustomerGuard, MepEmsLicenseGuard, MepFeatureGuard, EstimatesGuard],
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
    providers: [RedirectGuard, EstimatesGuard, PhysicalDrawingsGuard],
    declarations: [RedirectGuard],
    imports: [RouterModule.forRoot(appRoutes, { scrollPositionRestoration: 'enabled' })],
    exports: [RouterModule]
})

export class AppRoutingModule {
}