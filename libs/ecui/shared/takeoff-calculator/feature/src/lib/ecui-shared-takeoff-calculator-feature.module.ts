import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TakeoffCalculatorComponent } from './components/takeoff-calculator/takeoff-calculator.component';
import { TakeoffCalculatorNewSpreadsheeviewComponent } from './components/takeoff-calculator-new-spreadsheetview/takeoff-calculator-new-spreadsheetview.component';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { FormsModule } from '@angular/forms';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    UiCommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    TakeoffCalculatorNewSpreadsheeviewComponent,
  ],
  declarations: [TakeoffCalculatorComponent],
  exports: [TakeoffCalculatorComponent, TakeoffCalculatorNewSpreadsheeviewComponent],
})
export class EcuiSharedTakeoffCalculatorFeatureModule {}
