import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TopBarElements } from '@hcworkspace/shared/application/navigation/model';
import { TermsRendererComponent } from './components/terms-renderer/terms-renderer.component';
import { TermsOfServiceComponent } from './containers/terms-of-service/terms-of-service.component';
import { TermsOfServiceResolverService } from './services/terms-of-service-resolver.service';

const routes: Routes = [
  {
    path: '',
    component: TermsOfServiceComponent,
    resolve: { TermsOfServiceResolverService },
  },
  {
    path: 'download',
    component: TermsRendererComponent,
    resolve: { TermsOfServiceResolverService },
    data: {
      topBarElements: <TopBarElements>{
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: false,
        isGainsightHidden: true,
        isUserSettingsHidden: true,
      },
      isSidebarShown: false,
    },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TermsOfServiceRoutingModule {}
