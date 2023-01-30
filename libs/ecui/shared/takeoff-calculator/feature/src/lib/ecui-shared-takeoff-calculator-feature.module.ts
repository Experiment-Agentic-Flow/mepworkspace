import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TakeoffCalculatorComponent } from './components/takeoff-calculator/takeoff-calculator.component';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { FormsModule } from '@angular/forms';

@NgModule({
  imports: [CommonModule, FormsModule, UiCommonModule, TranslocoModule, TranslocoLocaleModule.forRoot()],
  declarations: [TakeoffCalculatorComponent],
  exports: [TakeoffCalculatorComponent],
})
export class EcuiSharedTakeoffCalculatorFeatureModule {}
