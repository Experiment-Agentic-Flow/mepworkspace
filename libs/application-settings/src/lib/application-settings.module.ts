import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { CommonModule } from '@angular/common';
import { EffectsModule } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';
import { RegionSelectionComponent } from './containers/region-selection/region-selection.component';
import { DxFormModule, DxValidationSummaryModule, DxButtonModule } from 'devextreme-angular';
import { DxiItemModule } from 'devextreme-angular/ui/nested';
import { TranslocoModule } from '@ngneat/transloco';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    NgSelectModule,
    ReactiveFormsModule,
    DxFormModule,
    DxiItemModule,
    DxButtonModule,
    DxValidationSummaryModule,
    SharedLegacyUtilsCommonModule,
    TranslocoModule,
    EffectsModule.forRoot([DataPersistence]),
  ],
  declarations: [RegionSelectionComponent],
})
export class ApplicationSettingsModule {}
