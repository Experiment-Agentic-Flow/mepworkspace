import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-autocount-toast-component',
  templateUrl: './autocount-toast.component.html',
  styleUrls: ['./autocount-toast.component.scss']
})
export class AutoCountToastComponent {

  @Input() isOpen: boolean;

  @Output() autoCountToastCancelled = new EventEmitter();

  onToastClosed() {
    this.cancelToast();
  }

  private cancelToast() {
    this.autoCountToastCancelled.emit();
  }
}
