import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TermsOfServiceComponent } from './containers/terms-of-service/terms-of-service.component';
import { DxButtonModule } from 'devextreme-angular';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TermsOfServiceRoutingModule } from './terms-of-service-routing.module';
import { SharedTermsOfServiceUiModule } from '@hcworkspace/shared/platform/terms-of-service/ui';
import { TermsRendererComponent } from './components/terms-renderer/terms-renderer.component';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

@NgModule({
  imports: [
    CommonModule,
    TermsOfServiceRoutingModule,
    DxButtonModule,
    TranslocoModule,
    SharedLegacyUtilsCommonModule,
    SharedTermsOfServiceUiModule,
    SharedLegacyUiModule,
    SharedUserInterfaceMepSpinnerModule,
  ],
  declarations: [TermsOfServiceComponent, TermsRendererComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: scopeName,
        loader: scopeLoader,
      },
      multi: true,
    },
  ],
})
export class SharedTermsOfServiceFeatureModule {
  static overrideTranslations(translation: any) {
    overrideTranslations(translation);
  }
}
