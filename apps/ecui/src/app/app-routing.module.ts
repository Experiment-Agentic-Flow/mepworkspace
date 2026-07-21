import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { librariesRoutes } from '@hcworkspace/ecui/shared/cost-library/feature';
import { CostTypeTableComponent } from '@hcworkspace/ecui/shared/cost-types/feature';
import { estimatingRoutes } from '@hcworkspace/ecui/shared/estimates/feature';
import { EditFormulaComponent, FormulasComponent } from '@hcworkspace/ecui/shared/formulas/feature';
import { KeyQuantityTypeTableComponent } from '@hcworkspace/ecui/shared/keyquantitytypes/feature';
import {
  DatabaseResolver,
  DatabaseTablesResolver,
  LabEqCrewContainerComponent,
  LabEqDatabasesContainer,
  LabEqDatabaseTablesContainer,
  LabEqRateTableComponent,
  RateTableMemberResolverService,
} from '@hcworkspace/ecui/shared/labor-equip-databases/feature';
import { projectsRoutes } from '@hcworkspace/ecui/shared/projects/feature';
import { UnitComponent, UnitsResolver } from '@hcworkspace/ecui/shared/units/feature';
import {
  WbsComponent,
  WbsCreateComponent,
  WbsHierarchyTableComponent,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/feature';
import {
  canActivateWithValidAuthentication,
  LoginComponent,
  LogoutComponent,
} from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { TopBarElements } from '@hcworkspace/shared/application/navigation/model';
import { drawingRoutes, drawingsResolver } from '@hcworkspace/shared/estimating/drawings/feature';
import {
  CustomerResolverService,
  InvalidLicenseComponent,
  MepCustomerComponent,
} from '@hcworkspace/shared/platform/mep-license/feature';
import { RedirectComponent } from '@hcworkspace/shared/utilities/routing';
import { ROUTE_PATHS } from './app.constants';
import { AccessForbiddenComponent } from './components/access-forbidden/access-forbidden.component';
import { AccessGuard } from './services/guards/access.guard';
import { canActivateWithValidSelectedCustomerAndRegion } from './services/guards/with-valid-selected-customer-and-region.guard';
import { menuType } from './menu/menu-type';

const authGuards: any[] = [
  canActivateWithValidAuthentication,
  AccessGuard,
  canActivateWithValidSelectedCustomerAndRegion,
];

const appRoutes: Routes = [
  {
    path: ROUTE_PATHS.EXTERNAL_REDIRECT,
    component: RedirectComponent,
    data: {
      breadcrumb: { skip: true },
      topBarElements: <TopBarElements>{
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: true,
      },
      isSidebarShown: false,
    },
  },
  {
    path: ROUTE_PATHS.LOGOUT,
    component: LogoutComponent,
    data: {
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      } as TopBarElements,
      isSidebarShown: false,
    },
  },
  {
    path: ROUTE_PATHS.EULA,
    loadChildren: () =>
      import('@hcworkspace/shared/platform/terms-of-service/feature').then((m) => m.SharedTermsOfServiceFeatureModule),
    data: {
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: true,
      } as TopBarElements,
      isSidebarShown: false,
    },
  },
  { path: ROUTE_PATHS.ACCESS_FORBIDDEN, component: AccessForbiddenComponent },
  {
    path: ROUTE_PATHS.LOGIN,
    component: LoginComponent,
    data: {
      breadcrumb: { skip: true },
      topBarElements: <TopBarElements>{
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: true,
      },
      isSidebarShown: false,
    },
  },
  {
    path: 'login/:code',
    component: LoginComponent,
    data: {
      breadcrumb: { skip: true },
      topBarElements: <TopBarElements>{
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: true,
      },
      isSidebarShown: false,
    },
  },
  {
    path: ROUTE_PATHS.LIBRARIES,
    children: [...librariesRoutes],
    canActivate: [...authGuards],
    data: { menuType: menuType.home, menuItemIds: ['menuCostLibrary'] },
  },
  {
    path: ROUTE_PATHS.LIBRARIES + '/system-tables',
    children: [...librariesRoutes],
    canActivate: [...authGuards],
    data: { menuType: menuType.home, menuItemIds: ['menuCostLibrary'] },
  },
  {
    path: 'libraries/cost-types/list',
    component: CostTypeTableComponent,
    canActivate: [...authGuards],
    data: { menuType: menuType.home, menuItemIds: ['menuCostLibrary'] },
  },
  {
    path: 'libraries/key-quantity-type/list',
    component: KeyQuantityTypeTableComponent,
    canActivate: [...authGuards],
    data: { menuType: menuType.home, menuItemIds: ['menuCostLibrary'] },
  },
  {
    path: 'wbs/create',
    component: WbsCreateComponent,
    canActivate: [...authGuards],
    data: {
      menuType: menuType.home,
      menuItemIds: ['menuCostLibrary'],
      isSidebarShown: false,
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: true,
        isGainsightHidden: false,
        isUserSettingsHidden: false,
      },
    },
  },
  {
    path: 'wbs/list',
    component: WbsHierarchyTableComponent,
    canActivate: [...authGuards],
    data: { menuType: menuType.home, menuItemIds: ['menuCostLibrary'] },
  },
  {
    path: 'wbs/edit/:wbsId',
    component: WbsComponent,
    canActivate: [...authGuards],
    data: { menuType: menuType.home, menuItemIds: ['menuCostLibrary'] },
  },
  {
    path: ROUTE_PATHS.ESTIMATES,
    children: [...estimatingRoutes],
    canActivate: [...authGuards],
    data: { menuType: menuType.home, menuItemIds: ['menuEstimates'] },
  },
  {
    path: 'units/list',
    component: UnitComponent,
    canActivate: [...authGuards],
    data: { menuType: menuType.home, menuItemIds: ['menuCostLibrary'] },
  },
  {
    path: 'formulas/list',
    component: FormulasComponent,
    canActivate: [...authGuards],
    data: { menuType: menuType.home, menuItemIds: ['menuCostLibrary'] },
  },
  {
    path: 'formulas/edit/:formulaId',
    component: EditFormulaComponent,
    canActivate: [...authGuards],
    data: { menuType: menuType.home, menuItemIds: ['menuCostLibrary'] },
  },
  {
    path: ROUTE_PATHS.PROJECTS,
    children: [...projectsRoutes],
    canActivate: [...authGuards],
    data: { menuType: menuType.home, menuItemIds: ['menuProjects'] },
  },
  {
    path: 'projects/estimates',
    children: [...estimatingRoutes],
    canActivate: [...authGuards],
    data: { menuType: menuType.home, menuItemIds: ['menuEstimates'] },
  },

  {
    path: 'labor/databases/list',
    component: LabEqDatabasesContainer,
    canActivate: [...authGuards],
    resolve: [DatabaseResolver],
    data: { menuType: menuType.home, menuItemIds: ['menuCostLibrary'] },
  },
  {
    path: 'labor/tables/:databaseId',
    component: LabEqDatabaseTablesContainer,
    canActivate: [...authGuards],
    resolve: [DatabaseTablesResolver],
    data: { menuType: menuType.home, menuItemIds: ['menuCostLibrary'] },
  },
  {
    path: 'labor/ratetables/:rateTableId',
    component: LabEqRateTableComponent,
    canActivate: [...authGuards],
    resolve: [RateTableMemberResolverService],
    data: { menuType: menuType.home, menuItemIds: ['menuCostLibrary'] },
  },
  {
    path: 'labor/crews/:crewId',
    component: LabEqCrewContainerComponent,
    canActivate: [...authGuards],
    data: { menuType: menuType.home, menuItemIds: ['menuCostLibrary'] },
  },
  {
    path: ROUTE_PATHS.API_ERROR,
    loadChildren: () =>
      import('@hcworkspace/shared/application/error/feature').then((m) => m.SharedApplicationErrorFeatureModule),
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
    path: ROUTE_PATHS.INVALID_LICENSE,
    component: InvalidLicenseComponent,
    data: {
      breadcrumb: { skip: true },
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: true,
      } as TopBarElements,
      isSidebarShown: false,
    },
  },
  {
    path: ROUTE_PATHS.DRAWINGS,
    children: [...drawingRoutes],
    canActivate: [...authGuards],
    resolve: [drawingsResolver, UnitsResolver],
    data: { menuType: menuType.shared, menuItemIds: ['menuDrawings'] },
  },
  {
    // This functionality is used to open the graphical takeoff drawing in a detached window
    path: 'drawing-viewer',
    loadChildren: () =>
      import('@hcworkspace/shared/estimating/graphical-takeoff/feature').then((m) => m.DetachedGraphicalTakeoffModule),
    data: {
      breadcrumb: { skip: true },
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: true,
      } as TopBarElements,
      isSidebarShown: false,
    },
  },
  { path: ROUTE_PATHS.TAKEOFF, redirectTo: ROUTE_PATHS.GRAPHICAL_TAKEOFF, pathMatch: 'full' },
  {
    path: ROUTE_PATHS.GRAPHICAL_TAKEOFF,
    loadChildren: () =>
      import('@hcworkspace/ecui/graphical-takeoff/feature').then((m) => m.EcuiGraphicalTakeoffFeatureModule),
    canActivate: [...authGuards],
    data: { menuType: menuType.shared, menuItemIds: ['menuTakeoff'] },
  },
  {
    path: ROUTE_PATHS.SETTINGS,
    loadChildren: () =>
      import('@hcworkspace/shared/estimating/user-company-settings/feature').then(
        (m) => m.SharedUserCompanySettingsFeatureModule
      ),
    canActivate: [...authGuards],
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
    // Shown on first login so the user can choose their company region (US / CA)
    path: ROUTE_PATHS.REGION,
    canActivate: [canActivateWithValidAuthentication],
    loadChildren: () =>
      import('@hcworkspace/shared/application-settings/feature').then(
        (m) => m.SharedApplicationSettingsFeatureModule
      ),
    data: {
      breadcrumb: { skip: true },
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
    path: ROUTE_PATHS.COMPANY_SETTINGS,
    canActivate: [canActivateWithValidAuthentication],
    loadChildren: () =>
      import('@hcworkspace/shared/application-settings/feature').then((m) => m.SharedApplicationSettingsFeatureModule),
    data: {
      breadcrumb: { skip: true },
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: true,
        isGainsightHidden: false,
        isUserSettingsHidden: false,
      } as TopBarElements,
      isSidebarShown: false,
    },
  },
  {
    path: ROUTE_PATHS.CUSTOMERS,
    canActivate: [canActivateWithValidAuthentication],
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
  { path: '', redirectTo: ROUTE_PATHS.ESTIMATES, pathMatch: 'full' },
];

@NgModule({
  imports: [RouterModule.forRoot(appRoutes, { scrollPositionRestoration: 'enabled' })],
  exports: [RouterModule],
})
export class AppRoutingModule {}
