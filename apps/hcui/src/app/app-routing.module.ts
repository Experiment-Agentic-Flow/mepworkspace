import { EquipmentResolverService, GeneralExpenseResolverService } from '@hcworkspace/closeout';
import { NgModule } from '@angular/core';
import { RouterModule, Routes, Route } from '@angular/router';
import { estimatesRoutes, EstimateNameComponent, UserResolverService } from '@hcworkspace/estimates';
import { accountRoutes } from '@hcworkspace/account';

import { CustomersComponent, CustomerGuard } from '@hcworkspace/license';
import { LoginComponent, AuthguardService, TheronGuard } from '@hcworkspace/authenticate';
import { takeoffRoutes } from '@hcworkspace/takeoff';
import { drawingRoutes } from '@hcworkspace/drawings';
import { ticksheetRoutes } from '@hcworkspace/ticksheet';
import { materialRoutes } from '@hcworkspace/material';
import { picklistRoutes } from '@hcworkspace/picklist';
import { itemRoutes } from '@hcworkspace/item';
import { DrawingsResolverService } from './services/drawings-resolver.service';
import { EstimatesResolverService } from './services/estimates-resolver.service';
import { RedirectGuard } from './services/redirect.guard';
import { closeoutRoutes } from '@hcworkspace/closeout';
import { summaryRoutes } from '@hcworkspace/summary';
import { PricedItemsResolverService } from './services/priced-items-resolver.service';
import { adminpicklistRoutes, ManufacturersResolveService, AllpicklistsResolveService } from '@hcworkspace/adminpicklist';
import { TakeoffResolverService } from '@hcworkspace/persist';
import { SystemsResolverService, SystemsetupResolveService, SystemsetupestimateResolveService, PicklistsetupestimateResolveService } from '@hcworkspace/share';
 
const estimateNameRoute: Route = { path: '', outlet: 'nav-center', component: EstimateNameComponent };

const appRoutes: Routes = [

    { path: 'externalRedirect', component: RedirectGuard, canActivate: [RedirectGuard] },
    { path: '', component: CustomersComponent, canActivate: [AuthguardService, CustomerGuard] },
    { path: 'login', component: LoginComponent },
    { path: 'login/:code', component: LoginComponent },
    { path: 'estimates', children: [...estimatesRoutes], canActivate: [AuthguardService], resolve: {
        EstimatesResolverService,
        user: UserResolverService,
    } },
    { path: 'account', children: accountRoutes, canActivate: [AuthguardService] },
    {
        path: 'takeoff', children: [...takeoffRoutes, estimateNameRoute], canActivate: [AuthguardService],
        resolve: { TakeoffResolverService }
    },
    {
        path: 'ticksheet', children: [...ticksheetRoutes, estimateNameRoute], canActivate: [AuthguardService],
        resolve: { TakeoffResolverService }
    },
    { path: 'summary', children: [ ...summaryRoutes, estimateNameRoute ], canActivate: [AuthguardService], resolve: [PricedItemsResolverService] } ,
    { path: 'drawings', children: [...drawingRoutes, estimateNameRoute], canActivate: [AuthguardService], resolve: [DrawingsResolverService]},
    { path: 'material', children: [...materialRoutes, estimateNameRoute], canActivate: [AuthguardService] },
    {
        path: 'picklist', children: [...picklistRoutes, estimateNameRoute], canActivate: [AuthguardService],
        resolve: {
            systemsetuptenant: SystemsetupResolveService,
            systemsetupestimate: SystemsetupestimateResolveService,
            systemsetuppicklisttenantestimate: PicklistsetupestimateResolveService
        },
        data: { context: 'TENANT' }
    },
    { path: 'item', children: itemRoutes, canActivate: [AuthguardService, TheronGuard] },
    { path: 'closeout', children: [...closeoutRoutes, estimateNameRoute], canActivate: [AuthguardService],
    resolve: {
        equipments: EquipmentResolverService, 
        generalexpenses: GeneralExpenseResolverService     
    }, },
    {
        path: 'adminpicklist', children: adminpicklistRoutes, canActivate: [AuthguardService, TheronGuard],
        resolve: {
            systems: SystemsResolverService,
            manufacturers: ManufacturersResolveService,
            allpicklists: AllpicklistsResolveService
        },
        data: { context: 'SEED' }
    }
];

@NgModule({
    providers: [RedirectGuard],
    declarations: [RedirectGuard],
    imports: [RouterModule.forRoot(appRoutes, {scrollPositionRestoration: 'enabled' })],
    exports: [RouterModule]
})
export class AppRoutingModule { }
