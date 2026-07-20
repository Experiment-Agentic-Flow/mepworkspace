import { Directive, Input, TemplateRef } from '@angular/core';

@Directive({
  selector: '[mepFormTemplate]',
  standalone: false,
})
export class MEPFormTemplateDirective {
  // eslint-disable-next-line @angular-eslint/no-input-rename
  @Input('mepFormTemplateOf') templateName: string;

  constructor(public tRef: TemplateRef<any>) {}
}
