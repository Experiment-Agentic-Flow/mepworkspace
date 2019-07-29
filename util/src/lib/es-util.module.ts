import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UtilsService } from './utils-service';
import { InputDirective } from './input.directive';

@NgModule({
  imports: [CommonModule],
  providers: [UtilsService],
  declarations: [InputDirective],
  exports: [InputDirective]
})
export class EsUtilModule {}
