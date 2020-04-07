import { Component, OnInit, Input } from '@angular/core';
import * as $ from "jquery";

@Component({
  selector: 'hcworkspace-bs-component-modal',
  templateUrl: './bs-component-modal.component.html',
  styleUrls: ['./bs-component-modal.component.scss']
})
export class BsComponentModalComponent implements OnInit {

  @Input() id: string = "bs-component-modal";
  @Input() closeClickOutside: boolean = false;
  @Input() modalDialog: boolean = true;
  @Input() closeOnEsc: boolean = false;
  @Input() backgroundColor: string = 'white';
  @Input() class: string[] = [];
  @Input() style: { [key: string]: string } = {};

  constructor() { }

  ngOnInit() {
  }

  ngOnDestroy() {
    let modalBackdrop = document.getElementsByClassName('modal-backdrop show');
    for (let i = 0; i < modalBackdrop.length; i++) {
      modalBackdrop.item(i).remove();
    }
  }

  show() {
    $(`#${this.id}`).modal({
      backdrop: (this.modalDialog ? (this.closeClickOutside ? true : 'static') : false),
      keyboard: this.closeOnEsc
    });
  }

  hide() {
    $(`#${this.id}`).modal('hide');
  }
}
