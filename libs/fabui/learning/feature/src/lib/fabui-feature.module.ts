import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { DxDataGridModule, DxPieChartModule } from 'devextreme-angular';
import { MikeTestComp4Component } from './components/mike-test-comp4/mike-test-comp4.component';

@NgModule({
  imports: [DxPieChartModule, DxDataGridModule],
  declarations: [],
  exports: [],
  providers: [],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class FabuiFeatureModule {}
