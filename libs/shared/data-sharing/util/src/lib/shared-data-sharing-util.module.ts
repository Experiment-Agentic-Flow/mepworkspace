import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'
import { DataSharingComponent } from './components/data-sharing/data-sharing.component';
import { DataSharingConfig } from 'libs/shared/data-sharing/util/src/lib/config/data-sharing-config';
import { ProfilesService } from 'libs/shared/data-sharing/util/src/lib/services/profiles.service'
import { MockProfilesService } from 'libs/shared/data-sharing/util/src/lib/mocks/mock-profiles-service'

@NgModule({
  imports: [CommonModule, FormsModule],
  declarations: [
    DataSharingComponent
  ],
  exports: [
    DataSharingComponent
  ],
  providers: [ ProfilesService, MockProfilesService ]
})
export class SharedDataSharingUtilModule {
  static forRoot(config: DataSharingConfig): ModuleWithProviders<SharedDataSharingUtilModule> {
    return {
      ngModule: SharedDataSharingUtilModule,
      providers: [
        { provide: DataSharingConfig, useValue: config }
      ]
    };
  }
}
