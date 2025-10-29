import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { DxChartModule, DxDataGridModule } from 'devextreme-angular';

@NgModule({
  imports: [DxChartModule, DxDataGridModule],
  declarations: [],
  exports: [],
  providers: [],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FabuiFeatureModule {}
