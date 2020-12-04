import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { McaaAuthenticationComponent } from './components/mcaa-authentication/mcaa-authentication.component';
import { DxButtonModule, DxTextBoxModule } from 'devextreme-angular';
import { FeatureToggleModule } from 'ngx-feature-toggle';

@NgModule({
  imports: [
    CommonModule,   
    DxTextBoxModule,
    DxButtonModule,
    FeatureToggleModule
  ],
  declarations: [McaaAuthenticationComponent],  
  providers: [ ]
})
export class HcuiMcaaAuthenticationFeatureModule {}
