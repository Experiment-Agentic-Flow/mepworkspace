import { Directive, Input, TemplateRef, ViewContainerRef } from '@angular/core';

/**
 * MEPTemplateDirective acts as a proxy template directive that the MEP Grid can utilize to create
 * a corresponsing dxTemplate into which the original template content will be projected.
 *
 * The reason we need this directive is that dxTemplates can only be declared directly
 * within a dx-data-grid and not from within its parent (consumers of MEP Grid).
 * */
@Directive({
  selector: '[mepTemplate]',
  standalone: false,
})
export class MEPTemplateDirective {
  // eslint-disable-next-line @angular-eslint/no-input-rename
  @Input('mepTemplateOf') templateName: string;

  constructor(
    public tRef: TemplateRef<any>,
    private vcRef: ViewContainerRef
  ) {}
}
