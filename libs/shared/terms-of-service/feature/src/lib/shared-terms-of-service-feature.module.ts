import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TermsOfServiceComponent } from './containers/terms-of-service/terms-of-service.component';
import { DxButtonModule } from 'devextreme-angular';
import { TranslocoModule } from '@ngneat/transloco';
import { TermsOfServiceRoutingModule } from './terms-of-service-routing.module';
import { SharedTermsOfServiceUiModule } from '../../../ui/src/lib/shared-terms-of-service-ui.module';
import { EulaComponent } from './containers/eula/eula.component';
import { PdfViewerModule } from 'ng2-pdf-viewer';

@NgModule({
  imports: [
    CommonModule,
    TermsOfServiceRoutingModule,
    DxButtonModule,
    TranslocoModule,
    SharedTermsOfServiceUiModule,
    PdfViewerModule    
  ],
  declarations: [
    TermsOfServiceComponent,
    EulaComponent
  ]
})
export class SharedTermsOfServiceFeatureModule {}
