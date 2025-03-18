import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormulasComponent } from './containers/formulas.component';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { FormulaRowComponent } from './components/formula-row/formula-row.component';
import { EditFormulaComponent } from './components/edit-formula/edit-formula.component';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { SharedCostLibraryFeatureModule } from '@hcworkspace/ecui/shared/cost-library/feature';
import { EcuiSharedTakeoffCalculatorFeatureModule } from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import { EditFormulaDefinitionComponent } from './components/edit-formula-definition/edit-formula-definition.component'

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
    SharedCostLibraryFeatureModule
  ],
  declarations: [
    FormulasComponent,
    FormulaRowComponent,
    EditFormulaComponent,
    EditFormulaDefinitionComponent
  ]
})

export class FormulasModule {
  constructor() {
  }
}
