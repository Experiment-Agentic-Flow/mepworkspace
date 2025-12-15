import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { featureScopeFactory } from './transloco.scope';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { ColumnChooserComponent } from './containers/column-chooser/column-chooser.modal';
import { MatExpansionModule } from '@angular/material/expansion';
import { DragDropModule } from '@angular/cdk/drag-drop';

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    DragDropModule,
    MatExpansionModule,
    SharedUserInterfaceMepSliderPanelModule
  ],
  declarations: [
    ColumnChooserComponent
  ],
  exports: [
    ColumnChooserComponent 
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