import { Route } from '@angular/router';
import { SupplyComponent } from '@hcworkspace/electricaldomain/supply/feature';
import { ProjectSummaryComponent } from '@hcworkspace/electricaldomain/controlpanel/feature';
import { CableComponent } from 'libs/electricaldomain/cable/feature/src/lib/components/cable/cable.component';

export const appRoutes: Route[] = [
  {
    path: 'supply/:projectId/:supplyId',
    loadChildren: () => import('@hcworkspace/electricaldomain/supply/feature').then((m) => m.ElectricaldomainSupplyFeatureModule),
    //canActivate: [MepAuthenticateGuard, AccessGuard],
    //resolve: { ProjectsResolverService, EstimatesResolverService, user: UserResolverService },
    data: {
      routeTranslationKey: 'supply',
      component: SupplyComponent
  //     breadcrumb: { skip: true },
  //     featureFlagGuard: { name: 'TruEst_Projects', redirectTo: '', useDefaultRedirect: true },
  //     menuType: menuType.home,
  //     menuItemIds: ['menuProjects'],
      },
    },
    {
      path: 'projectsummary/:projectId',
        loadChildren: () => import('@hcworkspace/electricaldomain/controlpanel/feature').then((m) => m.ElectricaldomainControlpanelFeatureModule),
        //canActivate: [MepAuthenticateGuard, AccessGuard],
        //resolve: { ProjectsResolverService, EstimatesResolverService, user: UserResolverService },
        data: {
          routeTranslationKey: 'projectsummary',
          component: ProjectSummaryComponent
      //     breadcrumb: { skip: true },
      //     featureFlagGuard: { name: 'TruEst_Projects', redirectTo: '', useDefaultRedirect: true },
      //     menuType: menuType.home,
      //     menuItemIds: ['menuProjects'],
          },
        },
        {
          path: 'cable/:projectId/:cableId',
          loadChildren: () => import('@hcworkspace/electricaldomain/cable/feature').then((m) => m.ElectricaldomainCableFeatureModule),
          data: {
            routeTranslationKey: 'cable',
            component: CableComponent
            },
        }
];
