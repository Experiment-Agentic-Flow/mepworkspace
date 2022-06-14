import { Injectable } from '@angular/core';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';

export class RuleResult {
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
export class RuleResultFactory {
  constructor(private toastService: ToastService) {}

  failed(reason: string = null): RuleResult {
    return this.result(false, reason);
  }

  success(): RuleResult {
    return this.result(true, null);
  }

  result(passed: boolean, reason: string): RuleResult {
    const result = new RuleResult(this.toastService);
    result.passed = passed;
    result.reason = reason;

    return result;
  }
}
