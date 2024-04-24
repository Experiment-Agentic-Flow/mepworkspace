/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Route } from '@angular/router';
import { AppShellComponent, NoAccessComponent, PopupRoutingComponent } from '@hcworkspace/sysque/toolbelt/feature';
import { AuthGuard } from './auth-guard';

export const appRoutes: Route[] = [
    {
        path: '',
        component: AppShellComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'dialog/:dialog-name',
        component: PopupRoutingComponent,
        canActivate: [AuthGuard],
      },  

      {
        path: 'no-access',
        component: NoAccessComponent
      },
      
      {
        path: '**',
        component: AppShellComponent,
        canActivate: [AuthGuard],
      },
];
