import { CommonModule } from '@angular/common';
import { Component, effect, ElementRef, ViewChild, inject, ChangeDetectionStrategy } from '@angular/core';
import { ApiMessagesPresenterService } from '../../services/api-messages-presenter.service';
import { ModusWcButton } from '@trimble-oss/moduswebcomponents-angular';

@Component({
  selector: 'fabui-api-messages-modal',
  standalone: true,
  imports: [CommonModule, ModusWcButton],
  templateUrl: './api-messages-modal.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./api-messages-modal.component.scss'],
})
export class ApiMessagesModalComponent {
  public readonly presenter = inject(ApiMessagesPresenterService);
  @ViewChild('dialog', { static: true }) dialogElementRef?: ElementRef<HTMLDialogElement>;

  constructor() {
    effect(() => {
      const dialog = this.dialogElementRef?.nativeElement;
      if (!dialog) {
        return;
      }

      if (this.presenter.activeModal()) {
        if (!dialog.open) {
          dialog.showModal();
        }
      } else if (dialog.open) {
        dialog.close();
      }
    });
  }

  onDialogClick(event: MouseEvent): void {
    const dialog = this.dialogElementRef?.nativeElement;
    if (dialog && event.target === dialog) {
      this.presenter.cancelActive();
    }
  }
}
