import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MepEllipsifyDirective } from './ellipsify/ellipsify.directive';
import { NgOptionHighlightDirective } from './ng-option-highlight/ng-option-highlight.directive';
@NgModule({
  imports: [CommonModule],
  declarations: [MepEllipsifyDirective, NgOptionHighlightDirective],
  exports: [MepEllipsifyDirective, NgOptionHighlightDirective],
})
export class SharedUserInterfaceDirectivesModule { }
