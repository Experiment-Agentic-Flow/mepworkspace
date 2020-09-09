import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TermsOfServiceComponent } from './containers/terms-of-service/terms-of-service.component';
import { DxButtonModule } from 'devextreme-angular';
import { TranslocoModule } from '@ngneat/transloco';
import { TermsOfServiceRoutingModule } from './terms-of-service-routing.module';
import { SharedTermsOfServiceUiModule } from '@hcworkspace/shared/terms-of-service/ui';

@NgModule({
  imports: [
    CommonModule,
    TermsOfServiceRoutingModule,
    DxButtonModule,
    TranslocoModule,
    SharedTermsOfServiceUiModule
  ],
  declarations: [TermsOfServiceComponent]
})
export class SharedTermsOfServiceFeatureModule {}
