import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TrimbleButtonComponent } from './components/trimble-button/trimble-button.component';
import { TrimbleInputfieldComponent } from './components/trimble-inputField/trimble-inputField.component';
import { UiCommonComponent } from './containers/ui-common/ui-common.component';
import { Route, RouterModule } from '@angular/router';
import { TrimbleInfoBoxComponent } from './components/trimble-info-box/trimble-info-box.component'
import { UiVersionBannerComponent } from './components/ui-version-banner/ui-version-banner.component';
import { MepAuthGuard } from '@hcworkspace/mepauthenticate';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

export const uiCommonRoutes: Route[] = [
  {path: '', component: UiCommonComponent, canActivate: [MepAuthGuard]}
];

@NgModule({
  imports: [CommonModule, RouterModule, TranslocoModule, TranslocoLocaleModule.init()],
  declarations: [TrimbleButtonComponent, TrimbleInputfieldComponent, TrimbleInfoBoxComponent, UiCommonComponent, UiVersionBannerComponent
  ],
  exports:[TrimbleButtonComponent, TrimbleInputfieldComponent, TrimbleInfoBoxComponent, UiVersionBannerComponent]
})
export class UiCommonModule {}
