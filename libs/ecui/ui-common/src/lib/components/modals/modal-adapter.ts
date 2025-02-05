import { BsBaseModal } from "./bs-base-modal";
import { BsComponentModalComponent } from "./bs-component-modal.component/bs-component-modal.component";

// this class make it possible for a component to pass on the job of invoking
// modal dialogs to a non-component.  Currently this is designed for bs-confirm-modals, but 
// this can be extended as needed.

export class ModalAdapter {
  constructor (public id: string, public modal: {show: () => void; hide: () => void; init: (data: any) => void}, public contentComponent?: {init: (data: any) => void}, public state?: any) {
    
    // initialize these with an empty function
    // The expectation is that the user of this adapter
    // will replace these callbacks with something that does what is needed
    this.confirmClicked = () => this.doNothing();      
    this.cancelClicked = () => this.doNothing(); 
  }

  show() {
    this.modal.show();
  }

  hide() {
    this.modal.hide();
  }

  init(data: any) {
    if (this.modal.init)
        this.modal.init(data);

    if (this.contentComponent && this.contentComponent.init)
      this.contentComponent.init(data);
  }

  doNothing() { 
    let breakpoint = 0
    /* function that does nothing*/ 
  }

  // tslint:disable: member-ordering
  confirmClicked: (data?: any) => void;
  cancelClicked: (data?: any) => void;
}

// if a component gets loaded as a modal dialog via modalAdapter, it should support init()
export interface ModalAdapterComponent {
  init: (data: any) => void;
}