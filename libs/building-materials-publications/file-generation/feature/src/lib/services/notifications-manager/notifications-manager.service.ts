import { Injectable, signal } from '@angular/core';
import {
  ToastNotification,
  ToastNotificationTypes,
} from '@hcworkspace/building-materials-publications/file-generation/model';

@Injectable({
  providedIn: 'root',
})
export class NotificationsManagerService {
  private readonly TOAST_DISMISS_DELAY_MS = 5000;
  private timeoutId: ReturnType<typeof setTimeout> | null = null;
  private _toastConfig = signal<ToastNotification | null>(null);

  get toastConfig() {
    return this._toastConfig.asReadonly();
  }

  showSuccess(title = '', message = ''): void {
    this._toastConfig.set({ title, message, type: ToastNotificationTypes.Success, visible: true });
    this.startAutoDismissTimer();
  }

  showInfo(title = '', message = ''): void {
    this._toastConfig.set({ title, message, type: ToastNotificationTypes.Info, visible: true });
    this.startAutoDismissTimer();
  }

  showWarning(title = '', message = ''): void {
    this._toastConfig.set({ title, message, type: ToastNotificationTypes.Warning, visible: true });
    this.startAutoDismissTimer();
  }

  showError(title = '', message = ''): void {
    this._toastConfig.set({ title, message, type: ToastNotificationTypes.Error, visible: true });
    this.startAutoDismissTimer();
  }

  dismissToast(): void {
    this._toastConfig.update((config) => (config ? { ...config, visible: false } : null));
  }

  private startAutoDismissTimer(): void {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }

    this.timeoutId = setTimeout(() => this.dismissToast(), this.TOAST_DISMISS_DELAY_MS);
  }
}
