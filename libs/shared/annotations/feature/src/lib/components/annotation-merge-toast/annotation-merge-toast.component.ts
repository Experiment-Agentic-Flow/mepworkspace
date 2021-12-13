import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-annotation-merge-toast-component',
  templateUrl: './annotation-merge-toast.component.html',
  styleUrls: ['./annotation-merge-toast.component.scss']
})
export class AnnotationMergeToastComponent {

  @Input() isShown: boolean;

  @Output() mergeToastCancelled = new EventEmitter();

  onToastCancelled() {
    this.mergeToastCancelled.emit();
  }

}
