import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedCanvasFrameworkFeatureModule } from '@hcworkspace/shared/canvas-framework/feature';
import { SharedSymbolPointsDataAccessModule } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { NgSelectModule } from '@ng-select/ng-select';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxListModule, DxPopupModule } from 'devextreme-angular';
import { SymbolPointCreateComponent } from './components/symbol-point-create/symbol-point-create.component';
import { SymbolPointSelectorComponent } from './components/symbol-point-selector/symbol-point-selector.component';
import { SymbolPointsOverviewComponent } from './components/symbol-points-overview/symbol-points-overview.component';
import { featureScopeFactory } from './transloco.scope';

@NgModule({
  imports: [
    CommonModule,
    DxPopupModule,
    FormsModule,
    ReactiveFormsModule,
    SharedCanvasFrameworkFeatureModule,
    TranslocoModule,
    TranslocoLocaleModule,
    DxListModule,
    NgSelectModule,
    SharedSymbolPointsDataAccessModule,
    SharedLegacyUiModule,
  ],
  declarations: [SymbolPointsOverviewComponent, SymbolPointSelectorComponent, SymbolPointCreateComponent],
  exports: [SymbolPointsOverviewComponent, SymbolPointSelectorComponent, SymbolPointCreateComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedEstimatingSymbolPointsFeatureModule {}
