import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AttachmentsComponent } from './containers/attachments/attachments.component';
import { AttachmentsConfig } from './config/attachments.config';

@NgModule({
  imports: [CommonModule],
  declarations: [AttachmentsComponent],
})
export class HcuiAttachmentsFeatureModule {
  static forRoot(config: AttachmentsConfig): ModuleWithProviders<HcuiAttachmentsFeatureModule> {
    return {
      ngModule: HcuiAttachmentsFeatureModule,
      providers: [{ provide: AttachmentsConfig, useValue: config }],
    };
  }
}
