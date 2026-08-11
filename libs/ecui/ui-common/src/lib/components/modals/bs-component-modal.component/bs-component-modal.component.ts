import { Component, Input, OnDestroy, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import $ from 'jquery';
import { NgClass, NgStyle } from '@angular/common';

@Component({
  selector: 'twineworkspace-bs-component-modal',
  templateUrl: './bs-component-modal.component.html',
  styleUrls: ['./bs-component-modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [NgClass, NgStyle],
})
export class BsComponentModalComponent implements OnDestroy {
  @Input() id = 'bs-component-modal';
  @Input() closeClickOutside = false;
  @Input() modalDialog = true;
  @Input() closeOnEsc = false;
  @Input() backgroundColor = 'white';
  @Input() border = false;
  @Input() class: string[] | string = [];
  @Input() style: { [key: string]: string } = {};
  @Output() onKeyUp = new EventEmitter<KeyboardEvent>();

  ngOnDestroy() {
    const modalBackdrop = document.getElementsByClassName('modal-backdrop show');
    for (let i = 0; i < modalBackdrop.length; i++) {
      if (modalBackdrop && modalBackdrop.item) {
        modalBackdrop.item(i).remove();
      }
    }
  }

  onKeyUpHandler(event: KeyboardEvent) {
    this.onKeyUp.emit(event);
  }

  // this is here for ModalAdapter
  init(data: any) {
    // not used at this point
  }

  show() {
    $(`#${this.id}`).modal({
      backdrop: this.modalDialog ? (this.closeClickOutside ? true : 'static') : false,
      keyboard: this.closeOnEsc,
    });
  }

  hide() {
    $(`#${this.id}`).modal('hide');
  }
}
