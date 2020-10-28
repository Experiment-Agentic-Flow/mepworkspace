import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { TermsRendererComponent } from './components/terms-renderer/terms-renderer.component';
import { TermsOfServiceComponent } from './containers/terms-of-service/terms-of-service.component';
import { TermsOfServiceResolverService } from './services/terms-of-service-resolver.service';

const routes: Routes = [
  {
    path: '',
    component: TermsOfServiceComponent,
    resolve: { TermsOfServiceResolverService }
  },
  {
    path: 'download',
    component: TermsRendererComponent,
    resolve: { TermsOfServiceResolverService }
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TermsOfServiceRoutingModule {}
