import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { TextProperties } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-edit-text',
  templateUrl: './edit-text.component.html',
  styleUrls: ['./edit-text.component.css']
})
export class EditTextComponent implements OnInit {

  @Input() textProperties: TextProperties;
  @Output() textChanged = new EventEmitter<TextProperties>();

  constructor() { }

  ngOnInit() {
  }

  applyChanges() {
    this.textChanged.emit(this.textProperties);
  }

}
