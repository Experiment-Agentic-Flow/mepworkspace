import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule, } from '@angular/forms';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { DxTooltipModule, DxSelectBoxModule } from 'devextreme-angular';
import { CivicAddressComponent } from './components/civic-address/civic-address.component';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { CommonModule } from '@angular/common';

@NgModule({
  imports: [
    FormsModule,
    CommonModule,
    TranslocoModule,
    DxTooltipModule,
    DxSelectBoxModule,
    ReactiveFormsModule,
  ],
  declarations: [CivicAddressComponent],
  exports: [CivicAddressComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: featureScopeName,
        loader: featureScopeLoader,
      },
      multi: true,
    },
  ]
})
export class SharedMepCivicAddressModule {}
