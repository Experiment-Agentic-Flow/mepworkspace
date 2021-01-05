import { Directive, Input, TemplateRef, ViewContainerRef } from '@angular/core';

/** 
 * MEPCellTemplateDirective acts as a proxy template directive that the MEP Grid can utilize to create 
 * a corresponsing dxTemplate into which the original template content will be projected.
 * 
 * The reason we need this directive is that dxTemplates can only be declared directly 
 * within a dx-data-grid and not from it's parent (consumers of the MEP Grid) via projection.
 * */
@Directive({
  selector: '[mepCellTemplate]'
})
export class MEPCellTemplateDirective {
  // tslint:disable-next-line: no-input-rename
  @Input('mepCellTemplateOf') templateName: string;

  constructor(private tRef: TemplateRef<any>, private vcRef: ViewContainerRef) { }
}
