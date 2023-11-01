import { CommonModule } from '@angular/common';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { LogoutComponent } from './logout/logout.component';
import { NgModule } from '@angular/core';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

@NgModule({
  imports: [CommonModule, SharedLegacyUiModule, SharedUserInterfaceMepSpinnerModule],
  declarations: [LogoutComponent],
  exports: [LogoutComponent],
})
export class SharedMepAuthenticateFeatureModule {}
