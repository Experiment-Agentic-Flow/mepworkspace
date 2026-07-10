import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { featureScopeFactory } from './transloco.scope';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { ColumnChooserComponent } from './containers/column-chooser/column-chooser.component';
import { MatExpansionModule } from '@angular/material/expansion';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { InfoModalComponent } from './containers/info-modal/info-modal.component';
import { GridPaginationComponent } from './containers/grid-pagination/grid-pagination.component';
import { StepperComponent } from './containers/stepper/stepper.component';
import { AdminAssistPortalSharedModelModule } from '@hcworkspace/admin-assist-portal/shared/model';
import { AdminAssistPortalSharedDataAccessModule } from '@hcworkspace/admin-assist-portal/shared/data-access';

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    DragDropModule,
    MatExpansionModule,
    AdminAssistPortalSharedDataAccessModule,
    AdminAssistPortalSharedModelModule,
    SharedUserInterfaceMepSliderPanelModule
  ],
  declarations: [
    StepperComponent,
    InfoModalComponent,
    ColumnChooserComponent,
    GridPaginationComponent
  ],
  exports: [
    StepperComponent,
    InfoModalComponent,
    ColumnChooserComponent,
    GridPaginationComponent,
    AdminAssistPortalSharedModelModule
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
export class AdminAssistPortalSharedFeatureModule {}
