import { GeneralHelper } from './general-helper';

// Mock the environment module
jest.mock('apps/fabui/src/environments/environment', () => ({
  environment: {
    production: false,
  },
}));

describe('GeneralHelper', () => {
  let consoleLogSpy: jest.SpyInstance;

  beforeEach(() => {
    // Spy on console.log
    consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
  });

  afterEach(() => {
    // Restore the original console.log
    consoleLogSpy.mockRestore();
    // Reset the environment mock to non-production
    jest.resetModules();
  });

  describe('devConsoleLog', () => {
    it('should log message in non-production environment', () => {
      const message = 'Test message';
      GeneralHelper.devConsoleLog(message);

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      expect(consoleLogSpy).toHaveBeenCalledWith(message);
    });

    it('should log message with optional parameters in non-production environment', () => {
      const message = 'Test message';
      const param1 = { key: 'value' };
      const param2 = [1, 2, 3];

      GeneralHelper.devConsoleLog(message, param1, param2);

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      expect(consoleLogSpy).toHaveBeenCalledWith(message + '\n', param1, param2);
    });

    it('should log message without optional parameters when they are undefined', () => {
      const message = 'Test message';
      GeneralHelper.devConsoleLog(message, undefined);

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      expect(consoleLogSpy).toHaveBeenCalledWith(message);
    });

    it('should log message without optional parameters when they are null', () => {
      const message = 'Test message';
      GeneralHelper.devConsoleLog(message, null);

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      expect(consoleLogSpy).toHaveBeenCalledWith(message);
    });

    it('should log message without optional parameters when they are empty string', () => {
      const message = 'Test message';
      GeneralHelper.devConsoleLog(message, '');

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      expect(consoleLogSpy).toHaveBeenCalledWith(message);
    });

    it('should log message with optional parameters when first parameter is 0 (falsy but valid)', () => {
      const message = 'Test message';
      GeneralHelper.devConsoleLog(message, 0);

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      // Note: 0 is falsy, so it will not append '\n'
      expect(consoleLogSpy).toHaveBeenCalledWith(message);
    });

    it('should log message with multiple optional parameters', () => {
      const message = 'Test message';
      const param1 = 'param1';
      const param2 = 'param2';
      const param3 = 'param3';

      GeneralHelper.devConsoleLog(message, param1, param2, param3);

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      expect(consoleLogSpy).toHaveBeenCalledWith(message + '\n', param1, param2, param3);
    });

    it('should not log message in production environment', () => {
      // Mock production environment
      jest.resetModules();
      jest.doMock('apps/fabui/src/environments/environment', () => ({
        environment: {
          production: true,
        },
      }));

      // Re-import the helper with the new mock
      const { GeneralHelper: ProductionHelper } = require('./general-helper');

      ProductionHelper.devConsoleLog('Test message');

      expect(consoleLogSpy).not.toHaveBeenCalled();
    });

    it('should not log message with optional parameters in production environment', () => {
      // Mock production environment
      jest.resetModules();
      jest.doMock('apps/fabui/src/environments/environment', () => ({
        environment: {
          production: true,
        },
      }));

      // Re-import the helper with the new mock
      const { GeneralHelper: ProductionHelper } = require('./general-helper');

      ProductionHelper.devConsoleLog('Test message', { key: 'value' }, [1, 2, 3]);

      expect(consoleLogSpy).not.toHaveBeenCalled();
    });
  });

  describe('devConsoleLogError', () => {
    it('should log error with optional parameters in non-production environment', () => {
      const param1 = 'error message';
      const param2 = { error: 'details' };

      GeneralHelper.devConsoleLogError(param1, param2);

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      expect(consoleLogSpy).toHaveBeenCalledWith('Error:' + '\n', [param1, param2]);
    });

    it('should log error without parameters in non-production environment', () => {
      GeneralHelper.devConsoleLogError();

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      expect(consoleLogSpy).toHaveBeenCalledWith('Error:' + '\n', []);
    });

    it('should log error with single parameter in non-production environment', () => {
      const errorMessage = 'Something went wrong';

      GeneralHelper.devConsoleLogError(errorMessage);

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      expect(consoleLogSpy).toHaveBeenCalledWith('Error:' + '\n', [errorMessage]);
    });

    it('should log error with multiple parameters in non-production environment', () => {
      const param1 = 'error message';
      const param2 = { code: 500 };
      const param3 = new Error('Test error');

      GeneralHelper.devConsoleLogError(param1, param2, param3);

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      expect(consoleLogSpy).toHaveBeenCalledWith('Error:' + '\n', [param1, param2, param3]);
    });

    it('should not log error in production environment', () => {
      // Mock production environment
      jest.resetModules();
      jest.doMock('apps/fabui/src/environments/environment', () => ({
        environment: {
          production: true,
        },
      }));

      // Re-import the helper with the new mock
      const { GeneralHelper: ProductionHelper } = require('./general-helper');

      ProductionHelper.devConsoleLogError('error message', { error: 'details' });

      expect(consoleLogSpy).not.toHaveBeenCalled();
    });
  });
});
