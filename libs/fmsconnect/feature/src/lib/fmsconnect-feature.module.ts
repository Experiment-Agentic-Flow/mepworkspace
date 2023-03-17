import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FmsComponentComponent } from './components/fms-component.component';


@NgModule({
  imports: [
    CommonModule,
  ],
  declarations: [FmsComponentComponent],
  providers: [],
  exports: [FmsComponentComponent]
})
export class FmsconnectFeatureModule {}
