import { Directive, ViewContainerRef } from '@angular/core';
export interface ContentHost {
  viewContainerRef: ViewContainerRef;
}

/**
 * ContentHostDirective provides an embedded viewContainerRef for the purposes of dynamically
 * creating components and injecting them into the viewRef.
 * Any element attributed with this directive can have content loaded dynamically by using the angular ViewContainerRef.createComponent function.
 */
@Directive({
  selector: '[mepContentHost]',
  standalone: false,
})
export class ContentHostDirective implements ContentHost {
  constructor(public viewContainerRef: ViewContainerRef) {}
}
