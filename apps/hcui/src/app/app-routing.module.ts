import { EquipmentResolverService, GeneralExpenseResolverService, LaborResolverService, SubResolverService, BreakdownResolverService  } from '@hcworkspace/closeout';
import { NgModule } from '@angular/core';
import { RouterModule, Routes, Route } from '@angular/router';
import { estimatesRoutes, EstimateNameComponent } from '@hcworkspace/estimates';

import { LicenseErrorsComponent, MepCustomerComponent, MepcustomerGuard, MepEmsLicenseGuard } from '@hcworkspace/license';
import { LoginComponent, AuthguardService, TheronGuard } from '@hcworkspace/authenticate';
import { takeoffRoutes } from '@hcworkspace/takeoff';
import { drawingRoutes } from '@hcworkspace/drawings';
import { ticksheetRoutes } from '@hcworkspace/ticksheet';
import { picklistRoutes } from '@hcworkspace/picklist';
import { DrawingsResolverService } from './services/drawings-resolver.service';
import { RedirectGuard } from './services/redirect.guard';
import { closeoutRoutes } from '@hcworkspace/closeout';
import { summaryRoutes } from '@hcworkspace/summary';
import { adminpicklistRoutes, ManufacturersResolveService, AllpicklistsResolveService } from '@hcworkspace/adminpicklist';
import { TakeoffResolverService } from '@hcworkspace/persist';
import { SystemsResolverService, SystemsetupResolveService, SystemsetupestimateResolveService, PicklistsetupestimateResolveService } from '@hcworkspace/share';
import { uiCommonRoutes } from '@hcworkspace/ui-common';
 
const estimateNameRoute: Route = { path: '', outlet: 'nav-center', component: EstimateNameComponent };

const appRoutes: Routes = [

    { path: 'externalRedirect', component: RedirectGuard, canActivate: [RedirectGuard] },
    { path: 'customers', component: MepCustomerComponent, canActivate: [AuthguardService] },
    { path: '', children: [...estimatesRoutes] },
    { path: 'login', component: LoginComponent },
    { path: 'login/:code', component: LoginComponent },
    { path: 'estimates', children: [...estimatesRoutes] },
    {
        path: 'takeoff', children: [...takeoffRoutes, estimateNameRoute], canActivate: [AuthguardService, MepcustomerGuard, MepEmsLicenseGuard],
        resolve: { TakeoffResolverService }
    },
    {
        path: 'ticksheet', children: [...ticksheetRoutes, estimateNameRoute], canActivate: [AuthguardService, MepcustomerGuard, MepEmsLicenseGuard],
        resolve: { TakeoffResolverService }
    },
    { path: 'summary', children: [ ...summaryRoutes, estimateNameRoute ] } ,
    { path: 'drawings', children: [...drawingRoutes, estimateNameRoute], canActivate: [AuthguardService], resolve: [DrawingsResolverService]},
    {
        path: 'picklist', children: [...picklistRoutes, estimateNameRoute], canActivate: [AuthguardService],
        resolve: {
            //systemsetuptenant: SystemsetupResolveService,
            systemsetupestimate: SystemsetupestimateResolveService,
            systemsetuppicklisttenantestimate: PicklistsetupestimateResolveService
        },
        data: { context: 'TENANT' }
    },
    { path: 'uicommon', children: [...uiCommonRoutes, estimateNameRoute], canActivate: [AuthguardService] },
    { path: 'closeout', children: [...closeoutRoutes, estimateNameRoute], canActivate: [AuthguardService, MepcustomerGuard, MepEmsLicenseGuard],
    resolve: {
        equipments: EquipmentResolverService,
        generalexpenses: GeneralExpenseResolverService,
        labors: LaborResolverService,
        subs: SubResolverService,
        breakdown: BreakdownResolverService 
    }, },
    {
        path: 'adminpicklist', children: adminpicklistRoutes, canActivate: [AuthguardService, TheronGuard],
        resolve: {
            systems: SystemsResolverService,
            manufacturers: ManufacturersResolveService,
            allpicklists: AllpicklistsResolveService
        },
        data: { context: 'SEED' }
    },
    {path: 'licenseError', component: LicenseErrorsComponent}
];

@NgModule({
    providers: [RedirectGuard],
    declarations: [RedirectGuard],
    imports: [RouterModule.forRoot(appRoutes, { scrollPositionRestoration: 'enabled' })],
    exports: [RouterModule]
})
export class AppRoutingModule {

}
