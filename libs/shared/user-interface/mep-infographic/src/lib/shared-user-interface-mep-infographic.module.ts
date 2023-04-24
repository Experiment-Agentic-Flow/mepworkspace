import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MepInfographicComponent } from './components/mep-infographic/mep-infographic.component';
import { AngularSvgIconModule } from 'angular-svg-icon';

@NgModule({
  imports: [CommonModule, AngularSvgIconModule.forRoot()],
  declarations: [MepInfographicComponent],
  exports:[MepInfographicComponent]
})
export class SharedUserInterfaceMepInfographicModule {}
