import { Route } from '@angular/router';
import { AppShellComponent, PopupRoutingComponent } from '@hcworkspace/sysque/toolbelt/feature';

export const appRoutes: Route[] = [
    {
        path: '',
        component: AppShellComponent,
      },
      {
        path: 'dialog/:dialog-name',
        component: PopupRoutingComponent,
      },      
];
