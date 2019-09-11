import { Component, OnInit, ViewChild, EventEmitter, Output } from '@angular/core';
import { DxFormComponent } from 'devextreme-angular';
import { Observable, of, merge, timer } from 'rxjs';
import { mapTo, delay, map, tap } from 'rxjs/operators';

@Component({
  selector: 'mep-mcaa-authentication',
  templateUrl: './mcaa-authentication.component.html',
  styleUrls: ['./mcaa-authentication.component.scss']
})
export class McaaAuthenticationComponent implements OnInit {
  @ViewChild(DxFormComponent, { static: true }) mcaaAuthenticationForm: DxFormComponent;

  validMcaaTokenFormat = false;
  showAuthenticating = false;
  showAuthenticationInput = true;
  showAuthenticated = false;
  showBusy$: Observable<boolean>;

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

  onSave() {
    this.showAuthenticating = true;
    this.showAuthenticationInput = false;

    this.showBusy$ = of(true);
    setTimeout(() => {
      this.showAuthenticated = true;
      this.showAuthenticating = false;
      this.showBusy$ = of(false);
    },3000);
  }

   
}
