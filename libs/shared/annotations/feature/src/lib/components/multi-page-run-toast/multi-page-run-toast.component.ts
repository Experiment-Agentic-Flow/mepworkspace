import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-multi-page-run-toast',
  templateUrl: './multi-page-run-toast.component.html',
  styleUrls: ['./multi-page-run-toast.component.scss']
})
export class MultiPageRunToastComponent {

  @Input() isShown: boolean;
  @Input() content: string;
  @Input() cancelButton: string;
  @Output() multiPageRunCancelled = new EventEmitter();

  onToastClosed() {
    this.cancelToast();
  }

  private cancelToast() {
    this.multiPageRunCancelled.emit();

  }
}