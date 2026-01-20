import { environment } from 'apps/fabui/src/environments/environment';

export class GeneralHelper {
  static devConsoleLog(message?: any, ...optionalParams: any[]): void {
    if (!environment.production) {
      if (optionalParams[0]) {
        console.log(message + '\n', ...optionalParams);
      } else {
        console.log(message);
      }
    }
  }

  static devConsoleLogError(...optionalParams: any[]): void {
    this.devConsoleLog('Error:', optionalParams);
  }
}
