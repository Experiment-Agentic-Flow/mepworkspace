import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { isListLikeIterable } from '@angular/core/src/change_detection/change_detection_util';

@Component({
  selector: 'trimble-button',
  templateUrl: './trimble-button.component.html',
  styleUrls: ['./trimble-button.component.scss']
})
export class TrimbleButtonComponent implements OnInit {

  @Input() label = null;
  @Output() btnEvent = new EventEmitter<any>();

  constructor() { }

  ngOnInit() {
  }

  onBtnClick($event){
    this.btnEvent.emit($event);
  }

}
