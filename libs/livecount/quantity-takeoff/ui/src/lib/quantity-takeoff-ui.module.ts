import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from './transloco.scope';
import { ManagePropertyContainerComponent } from './components/manage-property-container/manage-property-container.component';
import { AngularSplitModule } from 'angular-split';
import { ManagePropertyButtonComponent } from './components/manage-property-button/manage-property-button.component';
import { DxPopupModule, DxScrollViewModule, DxListModule, DxTooltipModule, DxButtonModule } from 'devextreme-angular';
import { ManagePropertyRowComponent } from './components/manage-property-row/manage-property-row.component';
import { MultiSelectDropdownComponent } from './components/multi-select-dropdown/multi-select-dropdown.component';
import { AddCustomPropertyComponent } from './components/add-custom-property/add-custom-property.component';
import { MergeTakeoffItemsButtonComponent } from './components/merge-takeoff-items-button/merge-takeoff-items-button.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    TranslocoModule,
    AngularSplitModule,
    DxPopupModule,
    DxScrollViewModule,
    DxListModule,
    DxTooltipModule,
    DxButtonModule,
    AddCustomPropertyComponent,
    ManagePropertyContainerComponent,
    ManagePropertyRowComponent,
    MultiSelectDropdownComponent,
    ManagePropertyButtonComponent,
    MergeTakeoffItemsButtonComponent,
  ],
  exports: [
    ManagePropertyContainerComponent,
    ManagePropertyButtonComponent,
    ManagePropertyRowComponent,
    MultiSelectDropdownComponent,
    MergeTakeoffItemsButtonComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class QuantityTakeoffUiModule {}
