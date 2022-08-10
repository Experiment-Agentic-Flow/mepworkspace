import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RedirectGuard } from '@hcworkspace/shared/utilities/routing';
import { librariesRoutes } from '@hcworkspace/ecui/cost-library/feature';
import { estimatingRoutes } from '@hcworkspace/ecui/estimates/feature';
import { WbsCreateComponent, WbsComponent } from '@hcworkspace/ecui/work-breakdown-structures/feature';
// For development experimentation.
import { SandBoxModule } from '@hcworkspace/ecui/utils-common';
import { UnitComponent } from '@hcworkspace/ecui/units/feature';
import { FormulasComponent } from '@hcworkspace/ecui/shared/formulas/feature';
import { EditFormulaComponent } from '@hcworkspace/ecui/shared/formulas/feature';
import { AccessForbiddenComponent } from './components/access-forbidden/access-forbidden.component';
import { projectsRoutes } from '@hcworkspace/ecui/projects/feature';
import { CostTypeTableComponent } from '@hcworkspace/ecui/cost-types/feature';
import {
  MepAuthenticateGuard,
  MepLoginAuthenticateGuard,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AccessGuard } from './services/guards/access.guard';
import { TopBarElements } from '@hcworkspace/shared/navigation/model';
import { CustomerResolverService, MepCustomerComponent } from '@hcworkspace/shared/mep-license-v3/feature';
import { drawingRoutes, DrawingsResolver, TakeoffOptionsComponent } from '@hcworkspace/shared/drawings/feature';

const authGuards: any[] = [MepAuthenticateGuard, AccessGuard];

const appRoutes: Routes = [
  { path: 'externalRedirect', component: RedirectGuard, canActivate: [RedirectGuard] },
  { path: 'AccessForbidden', component: AccessForbiddenComponent },
  { path: '', redirectTo: 'libraries', pathMatch: 'full' },
  { path: 'login', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: 'login/:code', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: 'libraries', children: [...librariesRoutes], canActivate: [...authGuards] },
  { path: 'wbs/create', component: WbsCreateComponent, canActivate: [...authGuards] },
  { path: 'wbs/:wbsId', component: WbsComponent, canActivate: [...authGuards] },
  { path: 'estimates', children: [...estimatingRoutes], canActivate: [...authGuards] },
  { path: 'units/unitstable', component: UnitComponent, canActivate: [...authGuards] },
  { path: 'formulas/formulastable', component: FormulasComponent, canActivate: [...authGuards] },
  { path: 'formulas/formulastable/:formulaId', component: EditFormulaComponent, canActivate: [...authGuards] },
  //{ path: 'error', component: LicenseErrorsComponent },
  { path: 'projects', children: [...projectsRoutes], canActivate: [...authGuards] },
  { path: 'projects/estimates', children: [...estimatingRoutes], canActivate: [...authGuards] },
  { path: 'libraries/cost/costtypetable', component: CostTypeTableComponent, canActivate: [...authGuards] },
  {
    path: 'apiError',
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
    path: 'drawings',
    children: [...drawingRoutes],
    canActivate: [MepAuthenticateGuard, AccessGuard],
    resolve: [DrawingsResolver]
  },
  { path: 'takeoff', redirectTo: "graphical-takeoff", pathMatch: 'full' },
  {
    path: 'graphical-takeoff',
    loadChildren: () =>
      import('@hcworkspace/livecount/graphical-takeoff/feature').then((m) => m.LivecountGraphicalTakeoffFeatureModule),
    canActivate: [MepAuthenticateGuard, AccessGuard]
  },
  {
    path: 'settings',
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
    path: 'customers',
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
