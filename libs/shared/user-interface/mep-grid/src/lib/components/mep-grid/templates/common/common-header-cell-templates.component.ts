import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';

export type MEPHeaderCellTemplate = 'defaultHeaderCell' | 'currencyHeaderCell' | 'multiSelection';

@Component({
  selector: 'mep-common-header-cell-templates',
  templateUrl: './common-header-cell-templates.component.html',
  styleUrls: ['./common-header-cell-templates.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CommonHeaderCellTemplatesComponent {
  @Input() currencySymbol: string;
  @Input() selectAll? = false;
  @Input() menuItems?: any[] = [];

  @Output() menuItemClick: EventEmitter<any> = new EventEmitter<any>();
  @Output() selectionValueChanged: EventEmitter<any> = new EventEmitter<any>();
  constructor() {}
}
