import { LoginComponent } from './../../../../libs/authenticate/src/lib/login/login.component';
import { ByeworldComponent } from './byeworld/byeworld.component';
import { AuthenticateModule } from '@hcworkspace/authenticate';
import { AuthgardService } from './../../../../libs/authenticate/src/lib/services/authgard.service';
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CommonModule } from '@angular/common';
//import { LoginComponent } from '@hcworkspace/authenticate/src/lib/login/login.component';
 
 
 

const appRoutes: Routes = [
   { path: '', redirectTo: 'login', pathMatch: 'full' },
   //{ path: 'byeworld', component: ByeworldComponent }
 // { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'login/:id', component: LoginComponent },
  { path: 'home/index', redirectTo: 'login' },
  { path: 'home/index/:id', redirectTo: 'login/:id' },
//  { path: '', redirectTo: 'login', pathMatch: 'full' },
//   { path: 'login', component: LoginComponent }
  {
    path: 'byeworld',
    component: ByeworldComponent,
    canActivate: [AuthgardService]
  },
];



@NgModule({
  imports: [
    CommonModule,
    RouterModule.forRoot(appRoutes),
    AuthenticateModule
  ],
  exports: [
    RouterModule
  ],
  declarations: []
})
export class AppRoutingModule { }
