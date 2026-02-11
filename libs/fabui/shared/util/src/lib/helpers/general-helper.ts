import { inject } from '@angular/core';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';

export class GeneralHelper {
  private static getEnvironmentType(): string | null {
    try {
      return inject(ENVIRONMENT_TYPE, { optional: true }) ?? null;
    } catch {
      return null;
    }
  }

  static devConsoleLog(message?: any, ...optionalParams: any[]): void {
    const envType = this.getEnvironmentType();
    if (!envType || envType === 'dev') {
      if (optionalParams[0]) {
        console.log(message + '\n', ...optionalParams);
      } else {
        console.log(message);
      }
    }
  }

  static devConsoleLogError(...optionalParams: any[]): void {
    this.devConsoleLog('Error:', ...optionalParams);
  }
}
