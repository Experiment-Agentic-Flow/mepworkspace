import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './containers/home.component';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { featureScopeFactory } from './transloco.scope';
import { ModusAngularComponentsModule } from '@trimble-oss/moduswebcomponents-angular';
import { PieChartComponent } from './components/pie-chart.component';
import { DxPieChartModule, DxTooltipModule } from 'devextreme-angular';

export const homeFeatureRoutes: Routes = [
  {
    path: '',
    component: HomeComponent,
  }
];

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    DxTooltipModule,
    DxPieChartModule,
    ModusAngularComponentsModule,
    RouterModule.forChild(homeFeatureRoutes)
  ],
  declarations: [HomeComponent, PieChartComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    }
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AdminAssistPortalHomeFeatureModule {}