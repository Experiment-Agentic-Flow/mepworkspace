import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'trimble-button',
  templateUrl: './trimble-button.component.html',
  styleUrls: ['./trimble-button.component.scss']
})
export class TrimbleButtonComponent implements OnInit {

  @Input() className = ''; // default value if none is passed
  @Input() type = 'button'; // default value if none is passed
  @Input() disabled = false; // default value if none is passed
  // eslint-disable-next-line @angular-eslint/no-output-on-prefix
  @Output() onClick = new EventEmitter<any>();


  constructor() { }

  ngOnInit() {
  }

  onButtonClick($event){
    this.onClick.emit($event);
  }

}
