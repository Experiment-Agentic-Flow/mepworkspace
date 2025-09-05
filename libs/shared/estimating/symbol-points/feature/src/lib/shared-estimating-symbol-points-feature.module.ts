import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedCanvasFrameworkFeatureModule } from '@hcworkspace/shared/canvas-framework/feature';
import { SharedSymbolPointsDataAccessModule } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';
import { NgSelectModule } from '@ng-select/ng-select';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxPopupModule } from 'devextreme-angular';
import { SymbolPointCreateComponent } from './components/symbol-point-create/symbol-point-create.component';
import { SymbolPointSelectorComponent } from './components/symbol-point-selector/symbol-point-selector.component';
import { SymbolPointsOverviewComponent } from './components/symbol-points-overview/symbol-points-overview.component';
import { SymbolCellTemplateComponent } from './components/symbol-points-overview/templates/symbol-cell-template/symbol-cell-template.component';
import { SymbolPointToggleCellTemplateComponent } from './components/symbol-points-overview/templates/symbol-point-toggle-cell-template/symbol-point-toggle-cell-template.component';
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
    NgSelectModule,
    SharedUserInterfaceToggleButtonModule,
    SharedUserInterfaceMepGridModule,
    SharedSymbolPointsDataAccessModule,
    SharedLegacyUiModule,
    SharedUserInterfaceMepSpinnerModule,
  ],
  declarations: [
    SymbolCellTemplateComponent,
    SymbolPointCreateComponent,
    SymbolPointSelectorComponent,
    SymbolPointsOverviewComponent,
    SymbolPointToggleCellTemplateComponent,
  ],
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
