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

  validateCallBackAuthenticationKeyinTheValidFormat(e) {
    
    var upperCaselettersAndNumbers = /^[0-9a-zA-Z]+$/;

    if (e.value.match(upperCaselettersAndNumbers && e.value.length === 32)){
      e.rule.isValid = true;
      this.validMcaaTokenFormat = true;
    }
    else{
      e.rule.isValid = false;
      this.validMcaaTokenFormat = false;
    }
    
    return e.isValid;
  }

  onCancel() {
    this.mcaaAuthenticationForm.instance.resetValues();
    this.cancelled.emit(true);
  }
}
