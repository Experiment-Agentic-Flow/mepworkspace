import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ManageViewComponent } from './components/manage-view/manage-view.component';
import { DxButtonModule, DxMenuModule, DxPopupModule, DxTooltipModule } from 'devextreme-angular';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { CreateViewComponent } from './components/create-view/create-view.component';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from './transloco.scope';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { ViewOptionsComponent } from './components/view-options/view-options.component';
import { ViewSelectorComponent } from './components/view-selector/view-selector.component';
import { NgSelectModule } from '@ng-select/ng-select';

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    NgSelectModule,
    FormsModule,
    ReactiveFormsModule,
    DxPopupModule,
    DxMenuModule,
    DxButtonModule,
    DxTooltipModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedLegacyUiModule,
  ],
  declarations: [ManageViewComponent, CreateViewComponent, ViewOptionsComponent, ViewSelectorComponent],
  exports: [ManageViewComponent, ViewOptionsComponent, ViewSelectorComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class LivecountMepGridViewsFeatureModule {}
