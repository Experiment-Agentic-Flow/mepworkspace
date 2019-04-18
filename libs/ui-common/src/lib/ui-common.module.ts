import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TrimbleButtonComponent } from './components/trimble-button/trimble-button.component';
import { TrimbleInputfieldComponent } from './components/trimble-inputField/trimble-inputField.component';
import { UiCommonComponent } from './containers/ui-common/ui-common.component';
import { Route } from '@angular/router';
import { AuthguardService } from '@hcworkspace/authenticate';


export const uiCommonRoutes: Route[] = [
  {path: '', component: UiCommonComponent, canActivate: [AuthguardService]}
];

@NgModule({
  imports: [CommonModule],
  declarations: [TrimbleButtonComponent, TrimbleInputfieldComponent, UiCommonComponent],
  exports:[TrimbleButtonComponent, TrimbleInputfieldComponent]
})
export class UiCommonModule {}
