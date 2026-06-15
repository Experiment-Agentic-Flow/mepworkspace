import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { featureScopeFactory } from './transloco.scope';
import { AdminAssistPortalSharedFeatureModule } from '@hcworkspace/admin-assist-portal/shared/feature';
import { DistributorIntegrationsComponent } from './containers/distributor-integrations.component';
import { AdminAssistPortalDistributorIntegrationsDataAccessModule } from '@hcworkspace/admin-assist-portal/distributor-integrations/data-access';
import { MatExpansionModule } from '@angular/material/expansion';
import { WorkflowPipe } from './assets/pipes/workflow.pipe';
import { ManageCommentComponent } from './components/manage-comment-modal/manage-comment-modal.component';
import { CustomTimeFormatPipe } from './assets/pipes/date-time.pipe';

export const distributorIntegrationsFeatureRoutes: Routes = [
  {
    path: '',
    component: DistributorIntegrationsComponent,
  }
];

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    MatExpansionModule,
    TranslocoLocaleModule,
    AdminAssistPortalSharedFeatureModule,
    AdminAssistPortalDistributorIntegrationsDataAccessModule,
    RouterModule.forChild(distributorIntegrationsFeatureRoutes)
  ],
  declarations: [
    WorkflowPipe,
    CustomTimeFormatPipe,
    ManageCommentComponent,
    DistributorIntegrationsComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    }
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AdminAssistPortalDistributorIntegrationsFeatureModule {}