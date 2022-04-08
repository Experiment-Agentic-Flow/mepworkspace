import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-linked-view-toast',
  templateUrl: './linked-view-toast.component.html'
})
export class LinkedViewToastComponent {

  @Input() visible: boolean;

  @Output() toastCancelled = new EventEmitter();
  @Output() nextButtonClicked = new EventEmitter();

  onToastCancelled(): void {
    this.toastCancelled.emit();
  }

  onNextButtonClicked(): void {
    this.nextButtonClicked.emit();
  }

}
