import { Route } from '@angular/router';

export const appRoutes: Route[] = [
    { path: '', redirectTo: 'supply', pathMatch: 'full' },
    {
      path: 'supply',
      loadChildren: () => import('@hcworkspace/electricaldomain/supply/feature').then((m) => m.ElectricaldomainSupplyFeatureModule),
      //canActivate: [MepAuthenticateGuard, AccessGuard],
      //resolve: { ProjectsResolverService, EstimatesResolverService, user: UserResolverService },
      data: {
        routeTranslationKey: 'supply',
    //     breadcrumb: { skip: true },
    //     featureFlagGuard: { name: 'TruEst_Projects', redirectTo: '', useDefaultRedirect: true },
    //     menuType: menuType.home,
    //     menuItemIds: ['menuProjects'],
      },
    }
];
