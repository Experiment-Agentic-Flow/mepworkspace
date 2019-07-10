import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TrimbleButtonComponent } from './components/trimble-button/trimble-button.component';
import { TrimbleInputfieldComponent } from './components/trimble-inputField/trimble-inputField.component';
import { UiCommonComponent } from './containers/ui-common/ui-common.component';
import { Route, RouterModule } from '@angular/router';
import { MepAuthGuard } from '@hcworkspace/authenticate';
import { TrimbleInfoBoxComponent } from './components/trimble-info-box/trimble-info-box.component'

export const uiCommonRoutes: Route[] = [
  {path: '', component: UiCommonComponent, canActivate: [MepAuthGuard]}
];

@NgModule({
  imports: [CommonModule, RouterModule],
  declarations: [TrimbleButtonComponent, TrimbleInputfieldComponent, TrimbleInfoBoxComponent, UiCommonComponent
  ],
  exports:[TrimbleButtonComponent, TrimbleInputfieldComponent, TrimbleInfoBoxComponent]
})
export class UiCommonModule {}
