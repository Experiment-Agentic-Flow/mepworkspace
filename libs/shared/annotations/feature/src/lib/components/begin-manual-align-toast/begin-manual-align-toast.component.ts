import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-begin-manual-align-toast',
  templateUrl: './begin-manual-align-toast.component.html',
  styleUrls: ['./begin-manual-align-toast.component.scss']
})
export class BeginManualAlignToastComponent {

  private _enableNextBtn: boolean;

  @Input() set enableNextBtn(value: boolean) {
    this._enableNextBtn = value;    
  }

  get enableNextBtn(): boolean {
    return this._enableNextBtn;
  }

  @Output() manualAlignToastCancelled = new EventEmitter();

  onClickCancel() {
    this.manualAlignToastCancelled.emit();
  }
}
