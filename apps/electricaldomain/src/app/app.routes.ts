import { Route } from '@angular/router';
import { SupplyComponent } from 'libs/electricaldomain/supply/feature/src/lib/components/supply/supply.component';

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
    }
];
