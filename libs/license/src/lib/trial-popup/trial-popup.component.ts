import { Component, OnInit, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'mep-trial-popup',
  templateUrl: './trial-popup.component.html',
  styleUrls: ['./trial-popup.component.scss']
})
export class TrialPopupComponent implements OnInit {

  @Output() cancel: EventEmitter<any> = new EventEmitter();
  @Output() requestTrial: EventEmitter<any> = new EventEmitter();


  constructor() { }

  ngOnInit() {
  }

  onCancel(e) {
    this.cancel.emit();
  }

  onTrial(e) {
    this.requestTrial.emit();
  }

}
