import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import { MepInfographicCompactComponent } from './components/mep-infographic-compact/mep-infographic-compact.component';
import { MepInfographicComponent } from './components/mep-infographic/mep-infographic.component';

@NgModule({
  imports: [
    CommonModule,
    AngularSvgIconModule.forRoot({
      loader: {
        provide: SvgLoader,
        useClass: SvgCustomLoader,
        deps: [HttpClient],
      },
    }),
  ],
  declarations: [MepInfographicComponent, MepInfographicCompactComponent],
  exports: [MepInfographicComponent, MepInfographicCompactComponent],
})
export class SharedUserInterfaceMepInfographicModule {}
