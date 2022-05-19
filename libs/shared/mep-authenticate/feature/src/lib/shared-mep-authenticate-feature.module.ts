import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedUiModule } from '@hcworkspace/shared/ui';
import { LogoutComponent } from './logout/logout.component';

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
export class SharedMepAuthenticateFeatureModule {}
