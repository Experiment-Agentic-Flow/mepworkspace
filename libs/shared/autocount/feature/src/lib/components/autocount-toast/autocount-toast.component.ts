import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-autocount-toast-component',
  templateUrl: './autocount-toast.component.html',
  styleUrls: ['./autocount-toast.component.scss']
})
export class AutoCountToastComponent {

  @Input() isShown: boolean;
  @Input() content: string;
  @Input() cancelButton: string;
  @Output() autoCountToastCancelled = new EventEmitter();

  onToastClosed() {
    this.cancelToast();
  }

  private cancelToast() {
    this.autoCountToastCancelled.emit();
    
  }
}
