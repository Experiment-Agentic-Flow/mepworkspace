import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { librariesRoutes } from '@hcworkspace/ecui/cost-library/feature';
import { estimatingRoutes } from '@hcworkspace/ecui/estimates/feature';
import { WbsComponent, WbsCreateComponent } from '@hcworkspace/ecui/work-breakdown-structures/feature';
import { RedirectGuard } from '@hcworkspace/shared/utilities/routing';
// For development experimentation.
import { CostTypeTableComponent } from '@hcworkspace/ecui/cost-types/feature';
import { projectsRoutes } from '@hcworkspace/ecui/projects/feature';
import { EditFormulaComponent, FormulasComponent } from '@hcworkspace/ecui/shared/formulas/feature';
import { UnitComponent } from '@hcworkspace/ecui/units/feature';
import { SandBoxModule } from '@hcworkspace/ecui/utils-common';
import {
    MepAuthenticateGuard,
    MepLoginAuthenticateGuard
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { drawingRoutes, DrawingsResolver } from '@hcworkspace/shared/drawings/feature';
import { CustomerResolverService, MepCustomerComponent } from '@hcworkspace/shared/mep-license/feature';
import { TopBarElements } from '@hcworkspace/shared/navigation/model';
import { ROUTE_PATHS } from './app.constants';
import { AccessForbiddenComponent } from './components/access-forbidden/access-forbidden.component';
import { AccessGuard } from './services/guards/access.guard';

const authGuards: any[] = [MepAuthenticateGuard, AccessGuard];

const appRoutes: Routes = [
  { path: ROUTE_PATHS.EXTERNAL_REDIRECT, component: RedirectGuard, canActivate: [RedirectGuard] },
  { path: ROUTE_PATHS.ACCESS_FORBIDDEN, component: AccessForbiddenComponent },
  { path: '', redirectTo: ROUTE_PATHS.LIBRARIES, pathMatch: 'full' },
  { path: ROUTE_PATHS.LOGIN, component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: 'login/:code', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: ROUTE_PATHS.LIBRARIES, children: [...librariesRoutes], canActivate: [...authGuards] },
  { path: 'wbs/create', component: WbsCreateComponent, canActivate: [...authGuards] },
  { path: 'wbs/:wbsId', component: WbsComponent, canActivate: [...authGuards] },
  { path: ROUTE_PATHS.ESTIMATES, children: [...estimatingRoutes], canActivate: [...authGuards] },
  { path: 'units/unitstable', component: UnitComponent, canActivate: [...authGuards] },
  { path: 'formulas/formulastable', component: FormulasComponent, canActivate: [...authGuards] },
  { path: 'formulas/formulastable/:formulaId', component: EditFormulaComponent, canActivate: [...authGuards] },
  //{ path: 'error', component: LicenseErrorsComponent },
  { path: ROUTE_PATHS.PROJECTS, children: [...projectsRoutes], canActivate: [...authGuards] },
  { path: 'projects/estimates', children: [...estimatingRoutes], canActivate: [...authGuards] },
  { path: 'libraries/cost/costtypetable', component: CostTypeTableComponent, canActivate: [...authGuards] },
  {
    path: ROUTE_PATHS.API_ERROR,
    loadChildren: () =>
      import('@hcworkspace/shared/application-error/feature').then((m) => m.SharedApplicationErrorFeatureModule),
    data: {
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      } as TopBarElements,
      isSidebarShown: false,
    },
  },
  {
    path: ROUTE_PATHS.DRAWINGS,
    children: [...drawingRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard],
    resolve: [DrawingsResolver]
  },
  { path: ROUTE_PATHS.TAKEOFF, redirectTo: ROUTE_PATHS.GRAPHICAL_TAKEOFF, pathMatch: 'full' },
  {
    path: ROUTE_PATHS.GRAPHICAL_TAKEOFF,
    loadChildren: () =>
      import('@hcworkspace/ecui/graphical-takeoff/feature').then((m) => m.EcuiGraphicalTakeoffFeatureModule),
    canActivate: [MepAuthenticateGuard, AccessGuard]
  },
  {
    path: ROUTE_PATHS.SETTINGS,
    loadChildren: () =>
      import('@hcworkspace/shared/user-settings/feature').then((m) => m.SharedUserSettingsFeatureModule),
    canActivate: [MepAuthenticateGuard, AccessGuard],
    data: {
      topBarElements: <TopBarElements>{
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: true,
        isGainsightHidden: false,
        isUserSettingsHidden: false,
      },
      isSidebarShown: false,
    },
  },
  {
    path: ROUTE_PATHS.CUSTOMERS,
    canActivate: [MepAuthenticateGuard],
    component: MepCustomerComponent,
    data: {
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: true,
      } as TopBarElements,
      isSidebarShown: false,
    },
    resolve: { CustomerResolverService },
  },
  // TODO: Probably should redirect to dashboard, but since we don't have that yet... libraries it is.
  // { path: '**', redirectTo: 'libraries' },
];

@NgModule({
  providers: [RedirectGuard],
  declarations: [RedirectGuard],
  imports: [RouterModule.forRoot(appRoutes, { scrollPositionRestoration: 'enabled' }), SandBoxModule],
  exports: [RouterModule],
})
export class AppRoutingModule {}
