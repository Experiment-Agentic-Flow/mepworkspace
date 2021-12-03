import { Directive, ViewContainerRef } from '@angular/core';

export interface ContentHost {
  viewContainerRef: ViewContainerRef;
}

@Directive({ selector: '[mepContentHost]' })
export class ContentHostDirective implements ContentHost {
  constructor(public viewContainerRef: ViewContainerRef) { }
}
