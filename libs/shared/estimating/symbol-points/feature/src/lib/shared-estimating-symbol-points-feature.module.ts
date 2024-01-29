import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { SharedCanvasFrameworkFeatureModule } from '@hcworkspace/shared/canvas-framework/feature';
import { SharedSymbolPointsDataAccessModule } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxListModule, DxSelectBoxModule } from 'devextreme-angular';
import { SymbolPointsOverviewComponent } from './components/symbol-points-overview/symbol-points-overview.component';
import { featureScopeFactory } from './transloco.scope';

@NgModule({
  imports: [
    CommonModule,
    SharedCanvasFrameworkFeatureModule,
    TranslocoModule,
    TranslocoLocaleModule,
    DxListModule,
    DxSelectBoxModule,
    SharedSymbolPointsDataAccessModule,
  ],
  declarations: [SymbolPointsOverviewComponent],
  exports: [SymbolPointsOverviewComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedEstimatingSymbolPointsFeatureModule {}
