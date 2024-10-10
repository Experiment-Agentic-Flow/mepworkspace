import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-toast',
  templateUrl: './toast.component.html',
  styleUrl: './toast.component.scss',
})
export class ToastComponent {
  @Input() filesLength: number;
  @Input() width: string;
  @Output() review: EventEmitter<void> = new EventEmitter<void>();

  reviewDownloadList() {
    this.review.emit();
  }
}
