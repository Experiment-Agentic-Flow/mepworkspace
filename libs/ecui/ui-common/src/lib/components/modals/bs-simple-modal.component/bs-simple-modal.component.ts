import { Component } from '@angular/core';
import { BsBaseModal } from '../bs-base-modal';

@Component({
  // tslint:disable-next-line: component-selector
  selector: 'bs-simple-modal',
  templateUrl: './bs-simple-modal.component.html',
  styleUrls: ['./../bs-modal.css'],
  standalone: false
})
export class BsSimpleModalComponent extends BsBaseModal {
  show() {
    super.show();

    setTimeout(() => {
      const input = document.getElementById(`ok-${this.id}Button`) as HTMLInputElement;
      if (input) {
        input.focus();
      }
    }, 0);
  }

  hide() {
    super.hide();
  }
}
