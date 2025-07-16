import { Input, Output, EventEmitter, Directive } from "@angular/core"
import $ from "jquery";
import "bootstrap";

export class BaseModalData {
  // Modal classes like modal-sm/lg
  modalClass: string;

  // Modal width if smaller than modal's max
  width: string;

  title: string;
  paragraphs: string[];

  okText: string;

  // optional payload that can be access on button click
  eventArgs: any;
}

@Directive({
  standalone: false
})
export class BsBaseModal {
  @Input() id = "bs-modal";
  @Input() closeClickOutside = false;
  @Input() modalDialog = true;
  @Input() closeOnEsc = false;
  @Input() isBubbleErrorToolTip = false;

  // Modal classes like modal-sm/lg
  modalClass: string;
  // Modal width if smaller than modal's max
  width: string;

  title = "Title";
  paragraphs: string[] = ["Paragraph1"];

  okText = "Ok";
  eventArgs: any;

  @Output() okClicked = new EventEmitter<any>();

  init(data: BaseModalData) {
    console.log("BaseModal init called with data:", data);

    this.modalClass = data.modalClass;
    this.width = data.width;
    this.title = data.title;
    this.paragraphs = data.paragraphs;
    this.okText = data.okText;
    this.eventArgs = data.eventArgs;
  }

  show() {
    $(`#${this.id}`).modal({
      backdrop: (this.modalDialog ? (this.closeClickOutside ? true : 'static') : false),
      keyboard: this.closeOnEsc
    });
  }

  onOk() {
    this.okClicked.emit(this.eventArgs);
    this.hide();
  }

  protected hide() {
    $(`#${this.id}`).modal('hide');
  }
}
