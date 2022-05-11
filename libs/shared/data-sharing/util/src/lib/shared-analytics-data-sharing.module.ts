import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'
import { DataSharingComponent } from './data-sharing-component/data-sharing.component';
import { DataSharingConfig } from 'libs/shared/data-sharing/util/src/lib/config/data-sharing-config';

@NgModule({
  imports: [CommonModule, FormsModule],
  declarations: [
    DataSharingComponent
  ],
  exports: [
    DataSharingComponent
  ]
})
export class SharedAnalyticsDataSharingModule {
  static forRoot(config: DataSharingConfig): ModuleWithProviders<SharedAnalyticsDataSharingModule> {
    return {
      ngModule: SharedAnalyticsDataSharingModule,
      providers: [
        { provide: DataSharingConfig, useValue: config }
      ]
    };
  }
}
