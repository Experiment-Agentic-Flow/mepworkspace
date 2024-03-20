import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxButtonModule, DxTextBoxModule } from 'devextreme-angular';
import { McaaAuthenticationComponent } from './components/mcaa-authentication/mcaa-authentication.component';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { RouterModule } from '@angular/router';
import { HcuiMcaaDataAccessModule } from '@hcworkspace/hcui/mcaa/data-access';

@NgModule({
  imports: [CommonModule, DxButtonModule, DxTextBoxModule, FeatureToggleModule, RouterModule, HcuiMcaaDataAccessModule],
  declarations: [McaaAuthenticationComponent],
})
export class HcuiMcaaFeatureModule {}
