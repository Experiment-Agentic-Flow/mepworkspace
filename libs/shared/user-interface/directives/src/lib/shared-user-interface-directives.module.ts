import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MepEllipsifyDirective } from './ellipsify/ellipsify.directive';

@NgModule({
  imports: [CommonModule],
  declarations: [MepEllipsifyDirective],
  exports: [MepEllipsifyDirective],
})
export class SharedUserInterfaceDirectivesModule {}
