import { Directive, ViewContainerRef } from '@angular/core'

@Directive({
  selector: '[modalInsertion]',
})
export class InsertionDirective {
  constructor(public viewContainerRef: ViewContainerRef) {}
}