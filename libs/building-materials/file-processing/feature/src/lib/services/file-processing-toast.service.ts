import { Injectable, computed, signal } from '@angular/core';
import { ToastNotification } from '@hcworkspace/building-materials/file-processing/model';

@Injectable()
export class FileProcessingToastService {
  readonly DISMISS_DELAY = 5000;

  private readonly _toast = signal<ToastNotification | null>(null);
  private _timeoutId: ReturnType<typeof setTimeout> | null = null;

  readonly toast = this._toast.asReadonly();
  readonly isVisible = computed(() => this._toast() !== null);

  show(toast: ToastNotification, duration = this.DISMISS_DELAY): void {
    if (this._timeoutId) {
      clearTimeout(this._timeoutId);
    }

    this._toast.set(toast);
    this._timeoutId = setTimeout(() => this.dismiss(), duration);
  }

  dismiss(): void {
    if (this._timeoutId) {
      clearTimeout(this._timeoutId);
    }
    this._toast.set(null);
    this._timeoutId = null;
  }
}
