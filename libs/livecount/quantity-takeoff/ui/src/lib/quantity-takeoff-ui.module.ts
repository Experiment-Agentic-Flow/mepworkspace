import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { featureScopeFactory } from './transloco.scope';
import { PropertyColumnOptionsContainerComponent } from './components/property-column-options-container/property-column-options-container.component';
import { AngularSplitModule } from 'angular-split';
import { PropertyColumnOptionsButtonComponent } from './components/property-column-options-button/property-column-options-button.component';
import { DxPopupModule, DxScrollViewModule, DxListModule, DxTooltipModule } from 'devextreme-angular';
import { PropertyColumnOptionsRowComponent } from './components/property-column-options-row/property-column-options-row.component';

@NgModule({
  imports: [CommonModule, RouterModule, TranslocoModule, AngularSplitModule, DxPopupModule, DxScrollViewModule, DxListModule, DxTooltipModule],
  declarations: [PropertyColumnOptionsContainerComponent, PropertyColumnOptionsButtonComponent, PropertyColumnOptionsRowComponent],
  exports: [PropertyColumnOptionsContainerComponent, PropertyColumnOptionsButtonComponent, PropertyColumnOptionsRowComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class QuantityTakeoffUiModule {}
