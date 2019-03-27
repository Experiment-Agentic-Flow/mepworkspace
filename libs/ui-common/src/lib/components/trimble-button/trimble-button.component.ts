import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { isListLikeIterable } from '@angular/core/src/change_detection/change_detection_util';

@Component({
// tslint:disable-next-line: component-selector
  selector: 'trimble-button',
  templateUrl: './trimble-button.component.html',
  styleUrls: ['./trimble-button.component.scss']
})
export class TrimbleButtonComponent implements OnInit {

  @Input() className = ''; // default value if none is passed
  @Input() type = 'button'; // default value if none is passed
  @Input() disabled = false; // default value if none is passed
  @Output() onClick = new EventEmitter<any>();


  constructor() { }

  ngOnInit() {
  }

  onButtonClick($event){
    this.onClick.emit($event);
  }

}
