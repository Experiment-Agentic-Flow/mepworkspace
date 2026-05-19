import { CommonModule, DatePipe } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { featureScopeFactory } from './transloco.scope';
import { ReactiveFormsModule } from '@angular/forms';
import { DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { AdminAssistPortalSharedFeatureModule } from '@hcworkspace/admin-assist-portal/shared/feature';
import { IntegratedDistributorsComponent } from './containers/integrated-distributors.component';
import { IntegratedDistributorsGridComponent } from './components/integrated-distributors-grid/integrated-distributors-grid.component';
import { FilterPanelComponent } from './components/filter-panel/filter-panel.component';
import { UrlCellTemplateComponent } from './components/integrated-distributors-grid/templates/url-cell-template.component';
import { DateTimeCellTemplateComponent as DateTimeCellTemplateComponent } from "./components/integrated-distributors-grid/templates/date-time-cell-template.component";
import { BadgeCellTemplateComponent } from './components/integrated-distributors-grid/templates/badge-cell-template.component';
import { MatExpansionModule } from '@angular/material/expansion';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { FilterTypePipe } from '@hcworkspace/admin-assist-portal/shared/feature';

export const integratedDistributorsFeatureRoutes: Routes = [
  {
    path: '',
    component: IntegratedDistributorsComponent,
  }
];

@NgModule({
  imports: [
    CommonModule,
    DxTemplateModule,
    DxSelectBoxModule,
    TranslocoModule,
    TranslocoLocaleModule,
    ReactiveFormsModule,
    MatExpansionModule,
    SharedUserInterfaceMepSliderPanelModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepSpinnerModule,
    AdminAssistPortalSharedFeatureModule,
    RouterModule.forChild(integratedDistributorsFeatureRoutes)
  ],
  declarations: [
    //Components
    IntegratedDistributorsComponent,
    IntegratedDistributorsGridComponent,
    FilterPanelComponent,
    //Grid Cell Templates
    BadgeCellTemplateComponent,
    DateTimeCellTemplateComponent,
    UrlCellTemplateComponent
  ],
  providers: [
    FilterTypePipe,
    DatePipe,
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    }
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AdminAssistPortalIntegratedDistributorsFeatureModule {}
