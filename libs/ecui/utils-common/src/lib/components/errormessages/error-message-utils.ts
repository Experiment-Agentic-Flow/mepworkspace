import { HttpErrorResponse } from "@angular/common/http";
import { TranslocoService } from "@ngneat/transloco";

export class ErrorMessageUtils {
  static getStatusTextFromHttpErrorResponse(translation: TranslocoService, error: HttpErrorResponse): string {
    if (error.status && typeof error.status === "number") {
      const key = "httpStatus.code." + error.status.toString();
      const statustext = translation.translate(key);
      return statustext;
    }

  return undefined;
  }
}