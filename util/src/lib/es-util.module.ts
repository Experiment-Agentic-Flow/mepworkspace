import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UtilsService } from './utils-service';
import { InputDirective } from './tree-view.directive';
import { ListDirective } from './list-view.directive';

@NgModule({
  imports: [CommonModule],
  providers: [UtilsService],
  declarations: [InputDirective, ListDirective],
  exports: [InputDirective, ListDirective]
})
export class EsUtilModule {}
