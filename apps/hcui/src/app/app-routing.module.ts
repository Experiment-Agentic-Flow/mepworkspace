import { NgModule } from '@angular/core';
import { RouterModule, Routes, Route } from '@angular/router';
import { estimatesRoutes, EstimateNameComponent } from '@hcworkspace/estimates';
import { accountRoutes } from '@hcworkspace/account';
import { presentationRoutes } from '@hcworkspace/presentation';
import { LicenseGuard, CustomersComponent } from '@hcworkspace/license';
import { LoginComponent, AuthguardService, TheronGuard } from '@hcworkspace/authenticate';
import { takeoffRoutes } from '@hcworkspace/takeoff';
import { drawingRoutes } from '@hcworkspace/drawings';
import { settingsRoutes } from '@hcworkspace/settings';
import { ticksheetRoutes } from '@hcworkspace/ticksheet';
import { materialRoutes } from '@hcworkspace/material';
import { itemRoutes} from '@hcworkspace/item';

const estimateNameRoute: Route = { path: '', outlet: 'nav-center', component: EstimateNameComponent }; 

const appRoutes: Routes = [
    { path: '', component: CustomersComponent, canActivate: [AuthguardService] },
    { path: 'login', component: LoginComponent},
    { path: 'login/:code', component: LoginComponent},
    { path: 'estimates', children: estimatesRoutes, canActivate: [AuthguardService] },
    { path: 'account', children: accountRoutes, canActivate: [AuthguardService] },
    { path: 'presentation', children: presentationRoutes, canActivate: [AuthguardService] },
    { path: 'takeoff', children: [ ...takeoffRoutes, estimateNameRoute ], canActivate: [AuthguardService] },
    { path: 'ticksheet', children: [ ...ticksheetRoutes, estimateNameRoute ], canActivate: [AuthguardService] },
    { path: 'drawings', children: [ ...drawingRoutes, estimateNameRoute ], canActivate: [AuthguardService] },
    { path: 'settings', children: settingsRoutes, canActivate: [AuthguardService] },
    { path: 'material', children: materialRoutes, canActivate: [AuthguardService] },
    { path: 'item', children: itemRoutes, canActivate: [AuthguardService, TheronGuard] },
  ];

  @NgModule({
    imports: [RouterModule.forRoot(appRoutes)],
    exports: [RouterModule]
})
export class AppRoutingModule { }
