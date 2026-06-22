import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { Route } from '@angular/router';
import { canActivateWithValidAuthentication } from '@hcworkspace/shared-platform-mep-authenticate-feature';
import {
  LinkEstimateWithoutProjectComponent,
  SharedEstimatingEstimatesFeatureModule,
} from '@hcworkspace/shared/estimating/estimates/feature';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { AttachmentsConfig } from './config/attachments.config';
import { AttachmentsComponent } from './containers/attachments/attachments.component';
import { featureScopeFactory } from './transloco.scope';

export const attachmentsFeatureRoutes: Route[] = [
  {
    path: '',
    component: AttachmentsComponent,
    canActivate: [canActivateWithValidAuthentication],
  },
];

@NgModule({
  imports: [CommonModule, SharedEstimatingEstimatesFeatureModule, TranslocoModule, LinkEstimateWithoutProjectComponent],
  declarations: [AttachmentsComponent],
  exports: [AttachmentsComponent],
})
export class SharedEstimatingAttachmentsFeatureModule {
  static forRoot(config: AttachmentsConfig): ModuleWithProviders<SharedEstimatingAttachmentsFeatureModule> {
    return {
      ngModule: SharedEstimatingAttachmentsFeatureModule,
      providers: [
        { provide: AttachmentsConfig, useValue: config },
        {
          provide: TRANSLOCO_SCOPE,
          useFactory: featureScopeFactory,
          multi: true,
        },
      ],
    };
  }
}
