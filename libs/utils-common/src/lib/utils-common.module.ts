import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BusyDirective } from './directives/busy.directive';

@NgModule({
  imports: [CommonModule],
  declarations: [BusyDirective],
  exports:[BusyDirective]
})
export class UtilsCommonModule {}
