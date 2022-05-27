import { CommonModule } from '@angular/common';
import { SharedUiModule } from '@hcworkspace/shared/ui';
import { LogoutComponent } from './logout/logout.component';
import { NgModule } from '@angular/core';

@NgModule({
  imports: [CommonModule,
    SharedUiModule],
    declarations: [
      LogoutComponent
    ],
    exports: [
      LogoutComponent
    ]
})
export class SharedMepAuthenticateFeatureModule { }
