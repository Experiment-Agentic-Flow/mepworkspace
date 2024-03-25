import { NgModule } from '@angular/core';
import { LoginComponent } from './login/login.component';
import { Routes, RouterModule, ExtraOptions } from '@angular/router';
import { NxWelcomeComponent } from './nx-welcome.component';
import { AuthGuard } from './guards/auth-guard';
import { AuthenticationHeaderComponent } from './authentication-header/authentication-header.component';

const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: '',
    component: NxWelcomeComponent,
  },
  { path: 'authentication-header',
    component: AuthenticationHeaderComponent,
    canActivate: [AuthGuard]
  }

];

const routerOptions: ExtraOptions = {
};


@NgModule({
  imports: [RouterModule.forRoot(routes, routerOptions)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
