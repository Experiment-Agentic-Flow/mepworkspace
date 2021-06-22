import { Injectable } from '@angular/core';
import { ToastService } from '@hcworkspace/utils-common';

export class GuardResult {
  passed: boolean;
  reason: string;

  constructor(private toastService: ToastService) {}

  warn(): boolean {
    return this._parse((msg: string) => {
      this.toastService.warning(msg);
    });
  }

  private _parse(failedCallback: (msg: string) => void): boolean {
    if (!this.passed) {
      if (failedCallback && this.reason) {
        failedCallback(this.reason);
      }
      return false;
    }
    return true;
  }
}

@Injectable({
  providedIn: 'root',
})
export class GuardResultFactory {
  constructor(private toastService: ToastService) {}

  failed(reason: string = null): GuardResult {
    return this.result(false, reason);
  }

  success(): GuardResult {
    return this.result(true, null);
  }

  result(passed: boolean, reason: string): GuardResult {
    const guard = new GuardResult(this.toastService);
    guard.passed = passed;
    guard.reason = reason;

    return guard;
  }
}
