import { Directive, ViewContainerRef } from "@angular/core";

@Directive({
    selector: '[adPopupDirective]',
})
export class SysquePopupAdDirective{
    constructor(public viewContainerRef: ViewContainerRef){}
}