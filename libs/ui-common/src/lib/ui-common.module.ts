import { A11yModule } from '@angular/cdk/a11y';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { TrimbleButtonComponent } from './components/trimble-button/trimble-button.component';
import { TrimbleInputFieldComponent } from './components/trimble-input-field/trimble-input-field.component';
import { UiCommonComponent } from './containers/ui-common/ui-common.component';
import { Route, RouterModule } from '@angular/router';
import { TrimbleInfoBoxComponent } from './components/trimble-info-box/trimble-info-box.component';
import { UiVersionBannerComponent } from './components/ui-version-banner/ui-version-banner.component';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SliderPanelComponent } from './components/slider-panel/slider-panel.component';
import { MepAuthenticateGuard } from '@hcworkspace/shared/mep-authenticate/data-access';

export const uiCommonRoutes: Route[] = [{ path: '', component: UiCommonComponent, canActivate: [MepAuthenticateGuard] }];

@NgModule({
  imports: [CommonModule, RouterModule, TranslocoModule, TranslocoLocaleModule.init(), UtilsCommonModule, A11yModule],
  declarations: [
    TrimbleButtonComponent,
    TrimbleInputFieldComponent,
    TrimbleInfoBoxComponent,
    UiCommonComponent,
    UiVersionBannerComponent,
    SliderPanelComponent,
  ],
  exports: [
    TrimbleButtonComponent,
    TrimbleInputFieldComponent,
    TrimbleInfoBoxComponent,
    UiVersionBannerComponent,
    SliderPanelComponent,
  ],
})
export class UiCommonModule {}
