import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import {
  ToastNotification,
  ToastNotificationTypes,
} from '@hcworkspace/building-materials-publications/file-generation/model';

@Injectable({
  providedIn: 'root',
})
export class NotificationsManagerService {
  private readonly destroyRef = inject(DestroyRef);

  private readonly toastDismissDelayMs = 5000;
  private timeoutId: ReturnType<typeof setTimeout> | null = null;
  private _toastConfig = signal<ToastNotification | null>(null);

  constructor() {
    this.destroyRef.onDestroy(() => this.clearAutoDismissTimer());
  }

  get toastConfig() {
    return this._toastConfig.asReadonly();
  }

  showSuccess(title = '', message = ''): void {
    this.showToast(ToastNotificationTypes.Success, title, message);
  }

  showInfo(title = '', message = ''): void {
    this.showToast(ToastNotificationTypes.Info, title, message);
  }

  showWarning(title = '', message = ''): void {
    this.showToast(ToastNotificationTypes.Warning, title, message);
  }

  showError(title = '', message = ''): void {
    this.showToast(ToastNotificationTypes.Error, title, message);
  }

  dismissToast(): void {
    this.clearAutoDismissTimer();
    this.setToastVisibility(false);
  }

  private showToast(type: ToastNotificationTypes, title: string, message: string): void {
    this._toastConfig.set({ title, message, type, visible: true });
    this.startAutoDismissTimer();
  }

  private setToastVisibility(visible: boolean): void {
    this._toastConfig.update((config) => (config ? { ...config, visible } : null));
  }

  private startAutoDismissTimer(): void {
    this.clearAutoDismissTimer();

    this.timeoutId = setTimeout(() => {
      this.timeoutId = null;
      this.setToastVisibility(false);
    }, this.toastDismissDelayMs);
  }

  private clearAutoDismissTimer(): void {
    if (!this.timeoutId) {
      return;
    }

    clearTimeout(this.timeoutId);
    this.timeoutId = null;
  }
}
