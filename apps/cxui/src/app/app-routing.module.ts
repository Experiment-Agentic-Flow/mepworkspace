import { CustomerResolverService, MepCustomerComponent } from '@hcworkspace/shared/mep-license-v3/feature';
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: 'customers',
    component: MepCustomerComponent,
    resolve: { CustomerResolverService },
  },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes)
  ],
  exports: [
    RouterModule
  ],
  declarations: []
})
export class AppRoutingModule { }
