import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MepInfographicComponent } from './components/mep-infographic/mep-infographic.component';

@NgModule({
  imports: [CommonModule],
  declarations: [MepInfographicComponent],
  exports:[MepInfographicComponent]
})
export class SharedUserInterfaceMepInfographicModule {}
