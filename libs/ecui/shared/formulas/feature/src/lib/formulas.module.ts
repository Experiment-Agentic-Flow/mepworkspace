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
import { FormulasCalculatorComponent } from '@hcworkspace/ecui/shared/formulas-calculator/feature';
import { EcuiSharedTakeoffCalculatorFeatureModule } from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import { SharedCostLibraryFeatureModule } from '@hcworkspace/ecui/shared/cost-library/feature';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    UiCommonModule,
    UtilsCommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    FormulasCalculatorComponent,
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
