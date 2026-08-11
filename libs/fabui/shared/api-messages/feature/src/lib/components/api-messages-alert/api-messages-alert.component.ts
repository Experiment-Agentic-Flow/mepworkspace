import { CommonModule } from '@angular/common';
import { Component, effect, ElementRef, ViewChild, inject, ChangeDetectionStrategy } from '@angular/core';
import { ModusWcButton } from '@trimble-oss/moduswebcomponents-angular';
import { ApiMessage } from '@hcworkspace/fabui/shared/api-messages/models';
import { ApiMessagesPresenterService } from '../../services/api-messages-presenter.service';

@Component({
  selector: 'fabui-api-messages-alert',
  standalone: true,
  imports: [CommonModule, ModusWcButton],
  templateUrl: './api-messages-alert.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./api-messages-alert.component.scss'],
})
export class ApiMessagesAlertComponent {
  public readonly presenter = inject(ApiMessagesPresenterService);
  @ViewChild('dialog', { static: true }) dialogElementRef?: ElementRef<HTMLDialogElement>;

  constructor() {
    effect(() => {
      const dialog = this.dialogElementRef?.nativeElement;
      if (!dialog) {
        return;
      }

      if (this.presenter.activeAlert()) {
        if (!dialog.open) {
          dialog.showModal();
        }
      } else if (dialog.open) {
        dialog.close();
      }
    });
  }

  activeAlertClass(): string | null {
    const alert = this.presenter.activeAlert();
    return alert ? `api-messages-alert--${alert.kind}` : null;
  }

  getAlertMessage(alert: ApiMessage): string {
    return alert.message || this.presenter.getMessageText(alert);
  }
}
