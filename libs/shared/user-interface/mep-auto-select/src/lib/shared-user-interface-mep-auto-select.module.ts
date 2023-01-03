import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AutoSelectDirective } from './directives/auto-select/auto-select.directive';

@NgModule({
  imports: [CommonModule],
  declarations: [AutoSelectDirective],
  exports: [AutoSelectDirective],
})
export class SharedUserInterfaceMepAutoSelectModule {}
