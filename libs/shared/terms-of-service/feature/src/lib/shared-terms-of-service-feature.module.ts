import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TermsOfServiceComponent } from './containers/terms-of-service/terms-of-service.component';
import { DxButtonModule } from 'devextreme-angular';
import { TranslocoModule } from '@ngneat/transloco';
import { TermsOfServiceRoutingModule } from './terms-of-service-routing.module';
import { SharedTermsOfServiceUiModule } from '@hcworkspace/shared/terms-of-service/ui';
import { TermsRendererComponent } from './components/terms-renderer/terms-renderer.component';
import { UtilsCommonModule } from '@hcworkspace/utils-common';

@NgModule({
  imports: [
    CommonModule,
    TermsOfServiceRoutingModule,
    DxButtonModule,
    TranslocoModule,
    UtilsCommonModule,
    SharedTermsOfServiceUiModule
  ],
  declarations: [TermsOfServiceComponent, TermsRendererComponent]
})
export class SharedTermsOfServiceFeatureModule {}
