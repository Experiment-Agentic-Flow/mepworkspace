import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-annotation-split-toast',
  templateUrl: './annotation-split-toast.component.html',
  styleUrls: ['./annotation-split-toast.component.scss']
})
export class AnnotationSplitToastComponent {

  @Input() isShown: boolean;

  @Output() splitToastCancelled = new EventEmitter();

  onToastCancelled() {
    this.splitToastCancelled.emit();
  }

}
