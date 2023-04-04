import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DndDirective } from './directives/dnd.directive';

@NgModule({
  imports: [CommonModule],
  declarations: [DndDirective],
  exports: [DndDirective],
})
export class SxuiUtilsCommonModule {}
