import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TopBarElements } from '@hcworkspace/shared/application/navigation/model';


const routes: Routes = [
  {
    path:'',
    loadChildren: () => import('@hcworkspace/fmsconnect/feature').then(
      m => m.FmsconnectFeatureModule,
    ),
    data: {
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: false,
      } as TopBarElements,
      isSidebarShown: false,
    },
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
