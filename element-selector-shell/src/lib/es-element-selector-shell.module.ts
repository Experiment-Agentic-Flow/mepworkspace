import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { EsFiltersModule } from '@contentselectorworkspacenew/es/filters';
import { ElementSelectorShellComponent } from './element-selector-shell/element-selector-shell.component';
import { StoreModule } from '@ngrx/store';
import { reducer } from './+state/es-shell.reducer';
import { EffectsModule } from '@ngrx/effects';
import { ESEffects } from './+state/es-shell.effects';

@NgModule({
  imports: [
    CommonModule,
    EsFiltersModule,
    StoreModule.forRoot({ reducer }),
    EffectsModule.forFeature([ESEffects])
  ],
  declarations: [ElementSelectorShellComponent],
  exports: [ElementSelectorShellComponent]
})
export class EsElementSelectorShellModule {}
