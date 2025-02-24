import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

@Component({
  // tslint:disable-next-line:component-selector
  selector: 'trimble-button',
  templateUrl: './trimble-button.component.html',
  styleUrls: ['./trimble-button.component.scss'],
  standalone: false
})
export class TrimbleButtonComponent implements OnInit {

  @Input() className = ''; // default value if none is passed
  @Input() type = 'button'; // default value if none is passed
  @Input() disabled = false; // default value if none is passed
  // tslint:disable-next-line:no-output-on-prefix
  @Output() onClick = new EventEmitter<any>();


  constructor() { }

  ngOnInit() {
  }

  onButtonClick($event){
    this.onClick.emit($event);
  }

}
