import { Directive, Input, TemplateRef, ViewContainerRef } from '@angular/core';

/** 
 * This directive acts as a proxy template that the MEP Grid can utilize to create 
 * a corresponsing dxTemplate in which the original template content will be projected.
 * 
 * dxTemplates cannot be projected directly from consumers of the MEP Grid as the mep-grid 
 * is the host and not the underlying dx-data-grid.
 * */
@Directive({
  selector: '[mepCellTemplate]'
})
export class MEPCellTemplateDirective {
  // tslint:disable-next-line: no-input-rename
  @Input('mepCellTemplateOf') templateName: string;

  constructor(private tRef: TemplateRef<any>, private vcRef: ViewContainerRef) { }
}
