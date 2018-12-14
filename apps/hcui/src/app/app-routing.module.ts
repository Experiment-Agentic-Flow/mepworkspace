import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { estimatesRoutes, EstimateNameComponent } from '@hcworkspace/estimates';
import { accountRoutes } from '@hcworkspace/account';
import { presentationRoutes } from '@hcworkspace/presentation';
import { CustomersComponent } from '@hcworkspace/license';
import { LoginComponent, AuthguardService } from '@hcworkspace/authenticate';
import { takeoffRoutes } from '@hcworkspace/takeoff';
import { drawingRoutes } from '@hcworkspace/drawings';
import { settingsRoutes } from '@hcworkspace/settings';
import { ticksheetRoutes } from '@hcworkspace/ticksheet';
import { materialRoutes } from '@hcworkspace/material';
import { itemRoutes} from '@hcworkspace/item';

const appRoutes: Routes = [
    { path: '', component: CustomersComponent, canActivate: [AuthguardService] },
    { path: 'login', component: LoginComponent},
    { path: 'login/:code', component: LoginComponent},
    { path: 'estimates', children: estimatesRoutes, canActivate: [AuthguardService] },
    { path: 'account', children: accountRoutes, canActivate: [AuthguardService] },
    { path: 'presentation', children: presentationRoutes, canActivate: [AuthguardService] },
    { path: 'takeoff', children: [
      ...takeoffRoutes,
      { path: '', outlet: 'nav-center', component: EstimateNameComponent }
    ], canActivate: [AuthguardService] },
    { path: 'ticksheet', children: ticksheetRoutes, canActivate: [AuthguardService] },
    { path: 'drawings', children: [
      ...drawingRoutes,
      { path: '', outlet: 'nav-center', component: EstimateNameComponent }
    ], canActivate: [AuthguardService] },
    { path: 'settings', children: settingsRoutes, canActivate: [AuthguardService] },
    { path: 'material', children: materialRoutes, canActivate: [AuthguardService] },
    { path: 'item', children: itemRoutes, canActivate: [AuthguardService] },
  ];

  @NgModule({
    imports: [RouterModule.forRoot(appRoutes)],
    exports: [RouterModule]
})
export class AppRoutingModule { }
