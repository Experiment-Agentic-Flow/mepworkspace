import { TestBed } from '@angular/core/testing';
import { GeneralHelper } from './general-helper';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';

describe('GeneralHelper', () => {
  let consoleLogSpy: jest.SpyInstance;

  beforeEach(() => {
    // Spy on console.log
    consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
  });

  afterEach(() => {
    // Restore the original console.log
    consoleLogSpy.mockRestore();
  });

  describe('devConsoleLog', () => {
    it('should log message when no injection context is available', () => {
      const message = 'Test message';
      GeneralHelper.devConsoleLog(message);

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      expect(consoleLogSpy).toHaveBeenCalledWith(message);
    });

    it('should log message in non-production environment', () => {
      TestBed.configureTestingModule({
        providers: [{ provide: ENVIRONMENT_TYPE, useValue: 'dev' }],
      });
      const message = 'Test message';
      TestBed.runInInjectionContext(() => GeneralHelper.devConsoleLog(message));

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      expect(consoleLogSpy).toHaveBeenCalledWith(message);
    });

    it('should log message with optional parameters in non-production environment', () => {
      TestBed.configureTestingModule({
        providers: [{ provide: ENVIRONMENT_TYPE, useValue: 'dev' }],
      });
      const message = 'Test message';
      const param1 = { key: 'value' };
      const param2 = [1, 2, 3];

      TestBed.runInInjectionContext(() => GeneralHelper.devConsoleLog(message, param1, param2));

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      expect(consoleLogSpy).toHaveBeenCalledWith(message + '\n', param1, param2);
    });

    it('should log message without optional parameters when they are undefined', () => {
      TestBed.configureTestingModule({
        providers: [{ provide: ENVIRONMENT_TYPE, useValue: 'dev' }],
      });
      const message = 'Test message';
      TestBed.runInInjectionContext(() => GeneralHelper.devConsoleLog(message, undefined));

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      expect(consoleLogSpy).toHaveBeenCalledWith(message);
    });

    it('should log message without optional parameters when they are null', () => {
      TestBed.configureTestingModule({
        providers: [{ provide: ENVIRONMENT_TYPE, useValue: 'dev' }],
      });
      const message = 'Test message';
      TestBed.runInInjectionContext(() => GeneralHelper.devConsoleLog(message, null));

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      expect(consoleLogSpy).toHaveBeenCalledWith(message);
    });

    it('should log message without optional parameters when they are empty string', () => {
      TestBed.configureTestingModule({
        providers: [{ provide: ENVIRONMENT_TYPE, useValue: 'dev' }],
      });
      const message = 'Test message';
      TestBed.runInInjectionContext(() => GeneralHelper.devConsoleLog(message, ''));

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      expect(consoleLogSpy).toHaveBeenCalledWith(message);
    });

    it('should log message with optional parameters when first parameter is 0 (falsy but valid)', () => {
      TestBed.configureTestingModule({
        providers: [{ provide: ENVIRONMENT_TYPE, useValue: 'dev' }],
      });
      const message = 'Test message';
      TestBed.runInInjectionContext(() => GeneralHelper.devConsoleLog(message, 0));

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      // Note: 0 is falsy, so it will not append '\n'
      expect(consoleLogSpy).toHaveBeenCalledWith(message);
    });

    it('should log message with multiple optional parameters', () => {
      TestBed.configureTestingModule({
        providers: [{ provide: ENVIRONMENT_TYPE, useValue: 'dev' }],
      });
      const message = 'Test message';
      const param1 = 'param1';
      const param2 = 'param2';
      const param3 = 'param3';

      TestBed.runInInjectionContext(() => GeneralHelper.devConsoleLog(message, param1, param2, param3));

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      expect(consoleLogSpy).toHaveBeenCalledWith(message + '\n', param1, param2, param3);
    });

    it('should not log message in production environment', () => {
      TestBed.configureTestingModule({
        providers: [{ provide: ENVIRONMENT_TYPE, useValue: 'prod' }],
      });

      TestBed.runInInjectionContext(() => GeneralHelper.devConsoleLog('Test message'));

      expect(consoleLogSpy).not.toHaveBeenCalled();
    });

    it('should not log message with optional parameters in production environment', () => {
      TestBed.configureTestingModule({
        providers: [{ provide: ENVIRONMENT_TYPE, useValue: 'prod' }],
      });

      TestBed.runInInjectionContext(() =>
        GeneralHelper.devConsoleLog('Test message', { key: 'value' }, [1, 2, 3])
      );

      expect(consoleLogSpy).not.toHaveBeenCalled();
    });
  });

  describe('devConsoleLogError', () => {
    it('should log error with optional parameters in non-production environment', () => {
      TestBed.configureTestingModule({
        providers: [{ provide: ENVIRONMENT_TYPE, useValue: 'dev' }],
      });
      const param1 = 'error message';
      const param2 = { error: 'details' };

      TestBed.runInInjectionContext(() => GeneralHelper.devConsoleLogError(param1, param2));

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      expect(consoleLogSpy).toHaveBeenCalledWith('Error:' + '\n', param1, param2);
    });

    it('should log error without parameters in non-production environment', () => {
      TestBed.configureTestingModule({
        providers: [{ provide: ENVIRONMENT_TYPE, useValue: 'dev' }],
      });

      TestBed.runInInjectionContext(() => GeneralHelper.devConsoleLogError());

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      expect(consoleLogSpy).toHaveBeenCalledWith('Error:');
    });

    it('should log error with single parameter in non-production environment', () => {
      TestBed.configureTestingModule({
        providers: [{ provide: ENVIRONMENT_TYPE, useValue: 'dev' }],
      });
      const errorMessage = 'Something went wrong';

      TestBed.runInInjectionContext(() => GeneralHelper.devConsoleLogError(errorMessage));

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      expect(consoleLogSpy).toHaveBeenCalledWith('Error:' + '\n', errorMessage);
    });

    it('should log error with multiple parameters in non-production environment', () => {
      TestBed.configureTestingModule({
        providers: [{ provide: ENVIRONMENT_TYPE, useValue: 'dev' }],
      });
      const param1 = 'error message';
      const param2 = { code: 500 };
      const param3 = new Error('Test error');

      TestBed.runInInjectionContext(() => GeneralHelper.devConsoleLogError(param1, param2, param3));

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      expect(consoleLogSpy).toHaveBeenCalledWith('Error:' + '\n', param1, param2, param3);
    });

    it('should not log error in production environment', () => {
      TestBed.configureTestingModule({
        providers: [{ provide: ENVIRONMENT_TYPE, useValue: 'prod' }],
      });

      TestBed.runInInjectionContext(() =>
        GeneralHelper.devConsoleLogError('error message', { error: 'details' })
      );

      expect(consoleLogSpy).not.toHaveBeenCalled();
    });
  });
});
