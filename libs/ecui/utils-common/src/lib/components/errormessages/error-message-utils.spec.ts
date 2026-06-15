import { HttpErrorResponse } from "@angular/common/http";
import { ErrorMessageUtils } from "./error-message-utils";
import { TranslocoService } from "@jsverse/transloco";

describe('ErrorMessageUtils', () => {
  let translationMock: TranslocoService;

  beforeEach(() => {
    jest.resetAllMocks();
    translationMock = { translate: jest.fn((key: string) => key) } as unknown as TranslocoService;
  });

  describe('getStatusTextFromHttpErrorResponse', () => {
    it('should return undefined when error is null', () => {
      const result = ErrorMessageUtils.getStatusTextFromHttpErrorResponse(translationMock, null);

      expect(result).toBeUndefined();
      expect(translationMock.translate).not.toHaveBeenCalled();
    });

    it('should return undefined when error is undefined', () => {
      const result = ErrorMessageUtils.getStatusTextFromHttpErrorResponse(translationMock, undefined);

      expect(result).toBeUndefined();
      expect(translationMock.translate).not.toHaveBeenCalled();
    });

    it('should return undefined when error has no status', () => {
      const error = {} as HttpErrorResponse;

      const result = ErrorMessageUtils.getStatusTextFromHttpErrorResponse(translationMock, error);

      expect(result).toBeUndefined();
      expect(translationMock.translate).not.toHaveBeenCalled();
    });

    it('should return undefined when status is a non-numeric string', () => {
      const error = { status: 'notANumber' } as unknown as HttpErrorResponse;

      const result = ErrorMessageUtils.getStatusTextFromHttpErrorResponse(translationMock, error);

      expect(result).toBeUndefined();
      expect(translationMock.translate).not.toHaveBeenCalled();
    });

    it('should return translated key when status is a numeric HTTP status code', () => {
      const error = { status: 401 } as unknown as HttpErrorResponse;
      (translationMock.translate as jest.Mock).mockReturnValue('Unauthorized');

      const result = ErrorMessageUtils.getStatusTextFromHttpErrorResponse(translationMock, error);

      expect(translationMock.translate).toHaveBeenCalledWith('httpStatus.401');
      expect(result).toBe('Unauthorized');
    });

    it('should build the correct translation key and return translated value when status code changes', () => {
      const error = { status: 404 } as unknown as HttpErrorResponse;
      (translationMock.translate as jest.Mock).mockReturnValue('Not Found');

      const result = ErrorMessageUtils.getStatusTextFromHttpErrorResponse(translationMock, error);

      expect(translationMock.translate).toHaveBeenCalledWith('httpStatus.404');
      expect(result).toBe('Not Found');
    });
  });

  describe('appendToMessage', () => {
    it('should return only the appended string when base message is empty', () => {
      const result = ErrorMessageUtils.appendToMessage('', 'new message');

      expect(result).toBe('new message');
      expect(result).not.toContain(ErrorMessageUtils.messageSeparator);
    });

    it('should return only the appended string when base message is null', () => {
      const result = ErrorMessageUtils.appendToMessage(null, 'new message');

      expect(result).toBe('new message');
      expect(result).not.toContain(ErrorMessageUtils.messageSeparator);
    });

    it('should concatenate base message and append with separator when base message is non-empty', () => {
      const result = ErrorMessageUtils.appendToMessage('first', 'second');

      expect(result).toBe(`first${ErrorMessageUtils.messageSeparator}second`);
      expect(result).toContain('\r\n\r\n');
      expect(result).toBe('first\r\n\r\nsecond');
    });
  });
});
