import { HttpErrorResponse } from "@angular/common/http";
import { TranslocoService } from "@jsverse/transloco";

export class ErrorMessageUtils {
  static getStatusTextFromHttpErrorResponse(translation: TranslocoService, error: HttpErrorResponse): string {
    if (error.status && typeof error.status === "number") {
      const key = "httpStatus." + error.status.toString();
      const statustext = translation.translate(key);
      return statustext;
    }

  return undefined;
  }
}