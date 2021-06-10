import { Injectable } from '@angular/core';
import { ToastService } from '@hcworkspace/utils-common';

export class GuardResult {
  passed: boolean;
  reason: string;

  constructor(private toastService: ToastService) {}

  warn = () => {
    return this._parse(this.toastService.warning);
  };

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
    let guard = new GuardResult(this.toastService);
    guard.passed = passed;
    guard.reason = reason;

    return guard;
  }
}
