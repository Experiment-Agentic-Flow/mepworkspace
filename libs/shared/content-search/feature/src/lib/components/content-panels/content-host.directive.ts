import { Directive, ViewContainerRef } from '@angular/core';

@Directive({
  selector: '[content-host]',
})
export class ContentHostDirective implements ContentHost {
  constructor(public viewContainerRef: ViewContainerRef) { }
}

export interface ContentHost {
  viewContainerRef: ViewContainerRef;
}
