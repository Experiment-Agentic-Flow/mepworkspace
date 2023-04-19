import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { Route } from '@angular/router';
import { MepAuthenticateGuard } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AttachmentsConfig } from './config/attachments.config';
import { AttachmentsComponent } from './containers/attachments/attachments.component';

export const attachmentsFeatureRoutes: Route[] = [
  {
    path: '',
    component: AttachmentsComponent,
    canActivate: [MepAuthenticateGuard],
  },
];

@NgModule({
  imports: [CommonModule],
  declarations: [AttachmentsComponent],
  exports: [AttachmentsComponent],
})
export class SharedEstimatingAttachmentsFeatureModule {
  static forRoot(config: AttachmentsConfig): ModuleWithProviders<SharedEstimatingAttachmentsFeatureModule> {
    return {
      ngModule: SharedEstimatingAttachmentsFeatureModule,
      providers: [{ provide: AttachmentsConfig, useValue: config }],
    };
  }
}
