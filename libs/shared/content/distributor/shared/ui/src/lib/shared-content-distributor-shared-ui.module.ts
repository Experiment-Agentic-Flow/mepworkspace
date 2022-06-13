import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DistributorAddressCellTemplateComponent } from './templates/distributor-address-cell-template.component';
import { DxTemplateModule } from 'devextreme-angular';

@NgModule({
  imports: [CommonModule, DxTemplateModule],
  declarations: [DistributorAddressCellTemplateComponent],
  exports: [DistributorAddressCellTemplateComponent],
})
export class SharedContentDistributorSharedLegacyUiModule {}
