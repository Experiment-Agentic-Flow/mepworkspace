import { Directive, Input } from '@angular/core';

@Directive({ selector: '[attribute]' })
export class Attribute {
  @Input('attribute-name') name: string;
  @Input('attribute-value') value: string;
}
