import { CommonModule } from '@angular/common';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { LogoutComponent } from './logout/logout.component';
import { NgModule } from '@angular/core';

@NgModule({
  imports: [CommonModule, SharedLegacyUiModule],
  declarations: [LogoutComponent],
  exports: [LogoutComponent],
})
export class SharedMepAuthenticateFeatureModule {}
