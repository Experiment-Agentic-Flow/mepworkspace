import { PresentationavComponent } from './presentationnav.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { ConfigureComponent } from './configure/configure.component';
import { ViewComponent } from './view/view.component';
import { DevExtremeModule } from 'devextreme-angular';
import { AuthguardService } from '@hcworkspace/authenticate';

export const presentationRoutes: Routes = [
  {
    path: '', component: PresentationavComponent, children: [
      {path: 'configure', component: ConfigureComponent,  canActivate: [AuthguardService]},
      {path: 'view', component: ViewComponent,  canActivate: [AuthguardService]},  
    ]
  },
];


@NgModule({
  imports: [
    CommonModule,
    DevExtremeModule,
    RouterModule
    // RouterModule.forChild([
    //     {path: '', pathMatch: 'full', component: PresentationavComponent}, 
    //     {path: 'configure', pathMatch: 'full', component: ConfigureComponent},
    //     {path: 'view', pathMatch: 'full', component: ViewComponent} 
    // ])
  ],
  declarations: [PresentationavComponent, ConfigureComponent, ViewComponent], 
  exports: [PresentationavComponent, ConfigureComponent, ViewComponent]
})
export class PresentationModule {}
