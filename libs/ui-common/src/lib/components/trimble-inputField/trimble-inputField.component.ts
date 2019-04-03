import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { isListLikeIterable } from '@angular/core/src/change_detection/change_detection_util';

@Component({
  selector: 'trimble-inputField',
  templateUrl: './trimble-inputField.component.html',
  styleUrls: ['./trimble-inputField.component.scss']
})
export class TrimbleInputfieldComponent implements OnInit {

  @Input() className = ''; // default value if none is passed
  @Input() disabled = false; // default value if none is passed
  @Input() type = "text";
  @Input() errorText = null;
  @Input() size="20"
  @Input() labelText = null;
  @Input() placeholderText = null;

  placeholderDisplayText:string = null;


  onKey(event: any) { // without type info

    let textValue = event.target.value;

    if (textValue == null) {textValue = ''}

    this.placeholderDisplayText = (textValue !== '') ? null : this.placeholderText;

    // if(textValue !== '' ) {
    //   this.placeholderDisplayText = null;
    // }
    // else {
    //   this.placeholderDisplayText = this.placeholderText;
    // }

  }

  constructor() {

  }

  ngOnInit() {
    if(this.errorText != null || this.errorText === ''){
      this.className = this.className.concat("--errors ");
    }

    this.placeholderDisplayText = this.placeholderText;
  }

}
