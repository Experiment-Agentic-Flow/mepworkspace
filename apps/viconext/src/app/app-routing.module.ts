import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule, Routes } from '@angular/router';
import { RedirectGuard } from '@hcworkspace/shared/utilities/routing';

const routes: Routes = [];

@NgModule({
  providers: [RedirectGuard],
  declarations: [RedirectGuard],
  imports: [
    BrowserModule,
    RouterModule.forRoot(routes, { relativeLinkResolution: 'legacy', paramsInheritanceStrategy: 'always' }),
  ],
   exports: [RouterModule]
})
export class AppRoutingModule { }
