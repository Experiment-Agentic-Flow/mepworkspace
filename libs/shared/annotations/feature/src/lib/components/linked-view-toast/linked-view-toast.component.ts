import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-linked-view-toast',
  templateUrl: './linked-view-toast.component.html',
  styleUrls: ['./linked-view-toast.component.scss']
})
export class LinkedViewToastComponent implements OnInit {

  @Input() isShown: boolean;

  @Output() toastCancelled = new EventEmitter();
  @Output() nextButtonClicked = new EventEmitter();

  constructor() {}

  ngOnInit(): void {}

  onToastCancelled(): void {
    this.toastCancelled.emit();
  }

  onNextButtonClicked(): void {
    this.nextButtonClicked.emit();
  }

}
