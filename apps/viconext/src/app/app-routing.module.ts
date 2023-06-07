import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule, Routes } from '@angular/router';
import { MepLoginAuthenticateGuard } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { TopBarElements } from '@hcworkspace/shared/application/navigation/model';
import { RedirectGuard } from '@hcworkspace/shared/utilities/routing';
import { LogoutComponent } from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { menuType } from './menu/menu-type';

const routes: Routes = [
  { path: '', redirectTo: 'graphical-takeoff', pathMatch: 'full' },
  { path: 'externalRedirect', component: RedirectGuard, canActivate: [RedirectGuard] },
  { path: 'login', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  { path: 'login/:code', component: MepLoginAuthenticateGuard, canActivate: [MepLoginAuthenticateGuard] },
  {
    path: 'logout',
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
    path: 'graphical-takeoff',
    loadChildren: () => import('@hcworkspace/viconext/qty-takeoff/feature').then(m => m.ViconextQtyTakeoffFeatureModule),
  //  canActivate: [MepLoginAuthenticateGuard],
    data: {
      menuType: menuType.home,
      menuItemIds: ['menuTakeoff']
    }
  },
];

@NgModule({
  providers: [RedirectGuard],
  declarations: [RedirectGuard],
  imports: [
    BrowserModule,
    RouterModule.forRoot(routes)
  ],
   exports: [RouterModule]
})
export class AppRoutingModule { }
