import { Input, Output, EventEmitter } from "@angular/core"
// See JQueryEventToDomEventDirective for importing $
import * as $ from "jquery";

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
    $(`#${this.id}`).show();
  }

  onOk() {
    this.okClicked.emit();
    this.hide();
  }

  protected hide() {
    $(`#${this.id}`).hide();
  }
}