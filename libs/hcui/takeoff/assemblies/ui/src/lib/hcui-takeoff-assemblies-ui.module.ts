import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { AssemblyItemQuantityCellTemplateComponent } from './components/assembly-details/templates/assembly-item-quantity-cell-template.component';
import { AssemblyItemFrequencyCellTemplateComponent } from './components/assembly-details/templates/assembly-item-frequency-template.component';
import { DxSelectBoxModule } from 'devextreme-angular';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    DxSelectBoxModule,
  ],
  declarations: [AssemblyItemQuantityCellTemplateComponent, AssemblyItemFrequencyCellTemplateComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: featureScopeName,
        loader: featureScopeLoader,
      },
      multi: true,
    },
  ],
  exports: [AssemblyItemQuantityCellTemplateComponent, AssemblyItemFrequencyCellTemplateComponent],
})
export class HcuiTakeoffAssembliesUiModule {}
