import { HttpErrorResponse } from "@angular/common/http";
import { ErrorMessageUtils } from "./error-message-utils";
import { TranslocoService } from "@jsverse/transloco";

describe('ErrorMessageUtils', () => {
  it('should check getStatusTextFromHttpErrorResponse', () => {
    let error1 = { } as HttpErrorResponse;
    let error2 = { status: "status" } as unknown as HttpErrorResponse;
    let error3 = { status: 401 } as unknown as HttpErrorResponse;
    let translation = { translate: (key) => { return key}} as TranslocoService;

    expect(ErrorMessageUtils.getStatusTextFromHttpErrorResponse(translation, error1)).toBeUndefined();
    expect(ErrorMessageUtils.getStatusTextFromHttpErrorResponse(translation, error2)).toBeUndefined();
    expect(ErrorMessageUtils.getStatusTextFromHttpErrorResponse(translation, error3)).not.toBeUndefined();
  });
});
