import { effect, inject, Injectable, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { ApiMessage } from '@hcworkspace/fabui/shared/api-messages/models';
import { ApiMessagesFacade } from '@hcworkspace/fabui/shared/api-messages/data-access';

@Injectable({
  providedIn: 'root',
})
export class ApiMessagesPresenterService {
  private readonly facade = inject(ApiMessagesFacade);
  private readonly toastService = inject(MepToastService);
  private readonly translocoService = inject(TranslocoService);

  readonly activeModal = signal<ApiMessage | null>(null);
  readonly activeAlert = signal<ApiMessage | null>(null);

  private readonly handledIds = new Set<string>();

  constructor() {
    effect(() => {
      const messages = this.facade.messages();
      for (const message of messages) {
        if (this.handledIds.has(message.id)) {
          continue;
        }

        const delivery = message.options?.delivery ?? 'toast';
        if (delivery === 'none') {
          this.handledIds.add(message.id);
          this.facade.dismiss(message.id);
          continue;
        }

        if (delivery === 'toast') {
          this.showToast(message);
          this.handledIds.add(message.id);
          this.facade.dismiss(message.id);
          continue;
        }

        if (delivery === 'modal') {
          if (!this.activeModal()) {
            this.activeModal.set(message);
            this.handledIds.add(message.id);
          }
        }

        if (delivery === 'alert') {
          if (!this.activeAlert()) {
            this.activeAlert.set(message);
            this.handledIds.add(message.id);
          }
        }
      }
    });
  }

  confirmActive(): void {
    const message = this.activeModal();
    if (!message) {
      return;
    }

    message.options?.onConfirm?.();
    this.closeActive();
  }

  cancelActive(): void {
    const message = this.activeModal();
    if (!message) {
      return;
    }

    message.options?.onCancel?.();
    this.closeActive();
  }

  closeActive(): void {
    const message = this.activeModal();
    if (!message) {
      return;
    }

    this.facade.dismiss(message.id);
    this.activeModal.set(null);
    this.openNextModal();
  }

  closeAlert(): void {
    const message = this.activeAlert();
    if (!message) {
      return;
    }

    this.facade.dismiss(message.id);
    this.activeAlert.set(null);
    this.openNextAlert();
  }

  private openNextModal(): void {
    const nextMessage = this.facade
      .messages()
      .find((message) => (message.options?.delivery ?? 'toast') === 'modal' && !this.handledIds.has(message.id));

    if (nextMessage) {
      this.activeModal.set(nextMessage);
      this.handledIds.add(nextMessage.id);
    }
  }

  private openNextAlert(): void {
    const nextMessage = this.facade
      .messages()
      .find((message) => (message.options?.delivery ?? 'toast') === 'alert' && !this.handledIds.has(message.id));

    if (nextMessage) {
      this.activeAlert.set(nextMessage);
      this.handledIds.add(nextMessage.id);
    }
  }

  private showToast(message: ApiMessage): void {
    const text = this.getMessageText(message);
    const duration = message.options?.toastDurationMs ?? 4000;

    switch (message.kind) {
      case 'error':
        this.toastService.error(text, 'toastError', duration);
        break;
      case 'warning':
        this.toastService.warning(text, 'toastWarning', duration);
        break;
      case 'success':
        this.toastService.success(text, 'toastSuccess', duration);
        break;
      case 'info':
      default:
        this.toastService.info(text, 'toastInfo', duration);
        break;
    }
  }

  getMessageText(message: ApiMessage): string {
    if (message.title) {
      return message.title;
    }

    if (message.message) {
      return message.message;
    }

    if (message.statusCode !== undefined) {
      return this.translocoService.translate('errors.general', {
        statusCode: message.statusCode,
        statusText: message.title ?? 'Error',
      });
    }

    return this.translocoService.translate('errors.general', {
      statusCode: '0',
      statusText: message.title ?? 'Error',
    });
  }
}
