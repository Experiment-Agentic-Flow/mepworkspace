import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { TopBarElements } from '@hcworkspace/data-models/estimate-models';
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
    resolve: { TermsOfServiceResolverService },
    data: {
      topBarElements: <TopBarElements>{
        isGainsightIconHidden: true,
        isSettingsCogHidden: true,
        isMenuIconAndEstimateNameHidden: true,
        isUserSettingsHidden: true,
        isEstimateIconLinkActive: false,
      },
    },
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TermsOfServiceRoutingModule {}
