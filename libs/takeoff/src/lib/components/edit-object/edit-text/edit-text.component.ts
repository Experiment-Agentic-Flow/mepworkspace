import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'mep-edit-text',
  templateUrl: './edit-text.component.html',
  styleUrls: ['./edit-text.component.css']
})
export class EditTextComponent implements OnInit {

  @Input() textProperties;
  @Output() textChanged = new EventEmitter<any>();

  constructor() { }

  ngOnInit() {
  }

  applyChanges() {
    this.textChanged.emit(this.textProperties);
  }

}
