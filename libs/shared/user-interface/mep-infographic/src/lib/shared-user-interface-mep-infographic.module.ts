import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { MepInfographicCompactComponent } from './components/mep-infographic-compact/mep-infographic-compact.component';
import { MepInfographicComponent } from './components/mep-infographic/mep-infographic.component';

@NgModule({
  imports: [CommonModule, AngularSvgIconModule.forRoot()],
  declarations: [MepInfographicComponent, MepInfographicCompactComponent],
  exports: [MepInfographicComponent, MepInfographicCompactComponent],
})
export class SharedUserInterfaceMepInfographicModule {}
