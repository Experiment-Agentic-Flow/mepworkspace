import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FmsComponentComponent } from './components/fms-component.component';
import { SafePipe } from './components/safe.pipe';

@NgModule({
  imports: [
    CommonModule,
  ],
  declarations: [FmsComponentComponent,SafePipe],
  providers: [],
  exports: [FmsComponentComponent]
})
export class FmsconnectFeatureModule {}
