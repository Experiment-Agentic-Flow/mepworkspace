import { Component, OnInit, ViewChild, EventEmitter, Output } from '@angular/core';
import { DxFormComponent } from 'devextreme-angular';

@Component({
  selector: 'mep-mcaa-authentication',
  templateUrl: './mcaa-authentication.component.html',
  styleUrls: ['./mcaa-authentication.component.scss']
})
export class McaaAuthenticationComponent implements OnInit {
  @ViewChild(DxFormComponent, { static: true }) mcaaAuthenticationForm: DxFormComponent;

  validMcaaTokenFormat = false;

  @Output() cancelled: EventEmitter<boolean> = new EventEmitter();

  constructor() { }

  ngOnInit() {
  }
  
  valueChanged(e) {
    var lettersAndNumbers = /^[0-9a-zA-Z]+$/;
    this.validMcaaTokenFormat = e.value.match(lettersAndNumbers) && e.value.length === 32;
  }
  
  onCancel() {
    this.cancelled.emit(true);
  }
}
