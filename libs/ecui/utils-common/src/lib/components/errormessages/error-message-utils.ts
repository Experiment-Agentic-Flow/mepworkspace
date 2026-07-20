import { HttpErrorResponse } from '@angular/common/http';
import { TranslocoService } from '@jsverse/transloco';

export class ErrorMessageUtils {
  static readonly messageSeparator = '\r\n\r\n';

  static getStatusTextFromHttpErrorResponse(translation: TranslocoService, error: HttpErrorResponse): string {
    if (error && error.status && typeof error.status === 'number') {
      const key = 'httpStatus.' + error.status.toString();
      const statustext = translation.translate(key);
      return statustext;
    }

    return undefined;
  }

  static appendToMessage(message: string, append: string): string {
    return message ? message.concat(ErrorMessageUtils.messageSeparator, append) : append;
  }
}
