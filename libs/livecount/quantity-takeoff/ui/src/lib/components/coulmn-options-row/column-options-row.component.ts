import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-column-options-row',
  templateUrl: './column-options-row.component.html',
  styleUrls: ['./column-options-row.component.scss'],
})
export class ColumnOptionsRowComponent {
  @Input() column: string;

  constructor(){}

}
