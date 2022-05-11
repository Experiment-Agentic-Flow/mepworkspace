import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

@Component({
  // tslint:disable-next-line: component-selector
  selector: 'trimble-input-field',
  templateUrl: './trimble-input-field.component.html',
  styleUrls: ['./trimble-input-field.component.scss']
})
export class TrimbleInputFieldComponent implements OnInit {

  @Input() className = ''; // default value if none is passed
  @Input() disabled = false; // default value if none is passed
  @Input() type = "text";
  @Input() errorText = null;
  @Input() size="20"
  @Input() labelText = null;
  @Input() placeholder = '';

  constructor() {

  }

  ngOnInit() {
    if(this.errorText != null || this.errorText === ''){
      this.className = this.className.concat("--errors ");
    }
  }

}
