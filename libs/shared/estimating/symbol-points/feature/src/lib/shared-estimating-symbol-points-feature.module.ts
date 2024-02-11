import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SharedCanvasFrameworkFeatureModule } from '@hcworkspace/shared/canvas-framework/feature';
import { SharedSymbolPointsDataAccessModule } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { NgSelectModule } from '@ng-select/ng-select';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxListModule } from 'devextreme-angular';
import { SymbolPointSelectorComponent } from './components/symbol-point-selector/symbol-point-selector.component';
import { SymbolPointsOverviewComponent } from './components/symbol-points-overview/symbol-points-overview.component';
import { featureScopeFactory } from './transloco.scope';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    SharedCanvasFrameworkFeatureModule,
    TranslocoModule,
    TranslocoLocaleModule,
    DxListModule,
    NgSelectModule,
    SharedSymbolPointsDataAccessModule,
    FormsModule,
  ],
  declarations: [SymbolPointsOverviewComponent, SymbolPointSelectorComponent],
  exports: [SymbolPointsOverviewComponent, SymbolPointSelectorComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedEstimatingSymbolPointsFeatureModule {}
