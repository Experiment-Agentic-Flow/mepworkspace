import { Component, Input } from '@angular/core';

export type MEPHeaderCellTemplate = 'defaultHeaderCell' | 'currencyHeaderCell'

@Component({
  selector: 'mep-common-header-cell-templates',
  templateUrl: './common-header-cell-templates.component.html',
  styleUrls: ['./common-header-cell-templates.component.scss']
})
export class CommonHeaderCellTemplatesComponent {
  @Input() currencySymbol: string;
  
  constructor() {}
}
