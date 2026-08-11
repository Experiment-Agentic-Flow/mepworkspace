import { Component, ChangeDetectionStrategy } from '@angular/core';
import { BsBaseModal } from '../bs-base-modal';
import { NgClass } from '@angular/common';
import { PrimaryButtonComponent } from '../../buttons/primary-button/primary-button.component';

@Component({
  selector: 'bs-simple-modal',
  templateUrl: './bs-simple-modal.component.html',
  styleUrls: ['./../bs-modal.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [NgClass, PrimaryButtonComponent],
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
