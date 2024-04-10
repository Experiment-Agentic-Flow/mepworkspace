import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { featureScopeFactory } from './transloco.scope';
import { ColumnOptionsContainerComponent } from './components/column-options-container/column-options-container.component';
import { AngularSplitModule } from 'angular-split';
import { ColumnOptionsButtonComponent } from './components/column-options-button/column-options-button.component';
import { DxPopupModule, DxScrollViewModule, DxListModule } from 'devextreme-angular';
import { ColumnOptionsRowComponent } from './components/coulmn-options-row/column-options-row.component';
import {} from 'devextreme-angular';

@NgModule({
  imports: [CommonModule, RouterModule, TranslocoModule, AngularSplitModule, DxPopupModule, DxScrollViewModule, DxListModule],
  declarations: [ColumnOptionsContainerComponent, ColumnOptionsButtonComponent, ColumnOptionsRowComponent],
  exports: [ColumnOptionsContainerComponent, ColumnOptionsButtonComponent, ColumnOptionsRowComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class QuantityTakeoffUiModule {}
