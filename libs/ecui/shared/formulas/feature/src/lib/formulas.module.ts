import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormulasComponent } from './containers/formulas.component';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { FormulaRowComponent } from './components/formula-row/formula-row.component';
import { EditFormulaComponent } from './components/edit-formula/edit-formula.component';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { EcuiSharedTakeoffCalculatorFeatureModule } from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import { SharedCostLibraryFeatureModule } from 'libs/ecui/shared/cost-library/feature/src/lib/shared-cost-library-feature.module';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    UiCommonModule,
    UtilsCommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    EcuiSharedTakeoffCalculatorFeatureModule,
    SharedCostLibraryFeatureModule,
  ],
  declarations: [
    FormulasComponent,
    FormulaRowComponent,
    EditFormulaComponent,
  ]
})

export class FormulasModule {
  constructor() {
  }
}
