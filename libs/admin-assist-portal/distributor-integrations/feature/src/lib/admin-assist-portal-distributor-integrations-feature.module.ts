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
import { ActionPipe, IntegrationStatusBadgePipe, WorkflowPipe } from './assets/pipes/workflow.pipe';
import { ManageCommentModalComponent } from './components/manage-comment-modal/manage-comment-modal.component';
import { UpdateHistoryModalComponent } from './components/update-history-modal/update-history-modal.component';
import { UpdateHistoryGridComponent } from './components/update-history-grid/update-history-grid.component';
import { ReactiveFormsModule } from '@angular/forms';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { StageCellTemplateComponent } from './components/update-history-grid/templates/stage-cell-template.component';
import { DxTemplateModule } from 'devextreme-angular';
import { StatusCellTemplateComponent } from './components/update-history-grid/templates/status-cell-template.component';
import { ActionCellTemplateComponent } from './components/update-history-grid/templates/action-cell-template.component';
import { EditedByCellTemplateComponent } from './components/update-history-grid/templates/edited-by-cell-template.component';
import { DateCellTemplateComponent } from './components/update-history-grid/templates/date-cell-template.component';
import { WorkflowTransitionModalComponent } from './components/workflow-transition-modal/workflow-transition-modal.component';
import { AdminAssistPortalSharedDataAccessModule } from '@hcworkspace/admin-assist-portal/shared/data-access';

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
    DxTemplateModule,
    ReactiveFormsModule,
    SharedUserInterfaceMepGridModule,
    AdminAssistPortalSharedDataAccessModule,
    AdminAssistPortalSharedFeatureModule,
    AdminAssistPortalDistributorIntegrationsDataAccessModule,
    RouterModule.forChild(distributorIntegrationsFeatureRoutes)
  ],
  declarations: [
    ActionPipe,
    WorkflowPipe,
    IntegrationStatusBadgePipe,
    ManageCommentModalComponent,
    WorkflowTransitionModalComponent,
    UpdateHistoryModalComponent,
    UpdateHistoryGridComponent,
    StageCellTemplateComponent,
    StatusCellTemplateComponent,
    ActionCellTemplateComponent,
    EditedByCellTemplateComponent,
    DateCellTemplateComponent,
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