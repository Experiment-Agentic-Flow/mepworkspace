import { NgModule } from '@angular/core';
import { TermsOfServiceComponent } from './terms-of-service/terms-of-service.component';
import { CommonModule } from '@angular/common';
import { TermsOfServiceRoutingModule } from './terms-of-service/terms-of-service-routing.module';
import { DxButtonModule } from 'devextreme-angular';
import { TranslocoModule } from '@ngneat/transloco';

@NgModule({
  imports: [
    CommonModule,
    TermsOfServiceRoutingModule,
    DxButtonModule,
    TranslocoModule
  ],
  declarations: [TermsOfServiceComponent]
})
export class SharedTermsOfServicesUiModule {}
