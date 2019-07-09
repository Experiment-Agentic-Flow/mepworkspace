import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { EsFiltersModule } from '@contentselectorworkspacenew/es/filters';
import { ElementSelectorShellComponent } from './element-selector-shell/element-selector-shell.component';

@NgModule({
  imports: [CommonModule, EsFiltersModule],
  declarations: [ElementSelectorShellComponent],
  exports: [ElementSelectorShellComponent]
})
export class EsElementSelectorShellModule {}
