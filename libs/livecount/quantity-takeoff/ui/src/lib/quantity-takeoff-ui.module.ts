import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { featureScopeFactory } from './transloco.scope';
import { ColumnOptionsContainerComponent } from './components/column-options-container/column-options-container.component';
import { AngularSplitModule } from 'angular-split';
import { ColumnOptionsButtonComponent } from './components/column-options-button/column-options-button.component';
import { DxPopupModule } from 'devextreme-angular';

@NgModule({
  imports: [CommonModule, RouterModule, TranslocoModule, AngularSplitModule, DxPopupModule],
  declarations: [ColumnOptionsContainerComponent, ColumnOptionsButtonComponent],
  exports: [ColumnOptionsContainerComponent, ColumnOptionsButtonComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class QuantityTakeoffUiModule {}
