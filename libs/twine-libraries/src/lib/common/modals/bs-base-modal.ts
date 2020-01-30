import { Input, Output, EventEmitter } from "@angular/core"
import * as $ from "jquery";
import "bootstrap";

export class BaseModalData {
  // Modal classes like modal-sm/lg
  modalClass: string;

  // Modal width if smaller than modal's max
  width: string;

  title: string;
  paragraphs: string[];

  okText: string;
}

export class BsBaseModal {
  @Input() id: string = "bs-modal";
  @Input() closeClickOutside: boolean = false;
  @Input() modalDialog: boolean = true;
  @Input() closeOnEsc: boolean = false;
  @Input() isBubbleErrorToolTip : boolean = false;

  // Modal classes like modal-sm/lg
  modalClass: string;
  // Modal width if smaller than modal's max
  width: string;

  title: string = "Title";
  paragraphs: string[] = ["Paragraph1"];

  okText: string = "OK";
  @Output() okClicked = new EventEmitter();

  init(data: BaseModalData) {
    this.modalClass = data.modalClass;
    this.width = data.width;
    this.title = data.title;
    this.paragraphs = data.paragraphs;
    this.okText = data.okText;
  }

  show() {
    $(`#${this.id}`).modal({
      backdrop: (this.modalDialog ? (this.closeClickOutside ? true : 'static') : false),
      keyboard: this.closeOnEsc
    });
  }

  onOk() {
    this.okClicked.emit();
    this.hide();
  }

  protected hide() {
    $(`#${this.id}`).modal('hide');
  }
}
