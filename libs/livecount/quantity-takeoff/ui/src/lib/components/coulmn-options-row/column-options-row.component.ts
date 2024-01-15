import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-column-options-row',
  templateUrl: './column-options-row.component.html',
  styleUrls: ['./column-options-row.component.scss'],
})
export class ColumnOptionsRowComponent implements OnInit {
  @Input() id: string;
  @Input() column: string;
  @Input() imageSrc: string;

  @Output() onItemButtonClick = new EventEmitter<string>();

  constructor() {}

  ngOnInit() {}

  onRowButtonClick(columnName) {
    this.onItemButtonClick.emit(columnName);
  }
}
