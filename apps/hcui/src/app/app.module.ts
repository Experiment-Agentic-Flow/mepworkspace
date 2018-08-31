 
 
 
 
//import { EstimatenavComponent } from './../../../../libs/estimate/src/lib/estimatenav.component';

import { LoginComponent } from '@hcworkspace/authenticate';
 
//import { CreateComponent } from './../../../../libs/estimate/src/lib/create/create.component';
import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { DevExtremeModule } from 'devextreme-angular';
import { AppComponent } from './app.component';
import { NxModule } from '@nrwl/nx';
import { RouterModule, Routes } from '@angular/router';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { AuthenticateModule } from '@hcworkspace/authenticate';
import { ByeworldComponent } from './byeworld/byeworld.component';
import { ParentnavComponent } from './parentnav/parentnav.component';
import { AuthgardService } from '@hcworkspace/authenticate';
import { EstimateModule, estimateRoutes } from '@hcworkspace/estimate';

 
 
 
const appRoutes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'login/:code', component: LoginComponent },
  {
    path: 'byeworld',
    component: ByeworldComponent,
    canActivate: [AuthgardService]
  },
  { path: 'estimate', children: estimateRoutes,  canActivate: [AuthgardService]}  
    //{ path: 'estimate', component: EstimatenavComponent,  canActivate: [AuthgardService]},
    // { path: 'job', children: estimateRoutes,  canActivate: [AuthgardService]}    
  // {
  //   path: 'estimate',
  //   loadChildren: '@hcworkspace/estimate#EstimateModule',
  //   canActivate: [AuthgardService]
  // },
];
@NgModule({
  declarations: [AppComponent, ByeworldComponent, ParentnavComponent],
  imports: [
    BrowserModule,
    HttpClientModule,
    DevExtremeModule,
    NxModule.forRoot(),
    RouterModule.forRoot(appRoutes, { initialNavigation: 'enabled', enableTracing: true }, ),
    AuthenticateModule,
    EstimateModule
  ], exports: [
    RouterModule
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}
