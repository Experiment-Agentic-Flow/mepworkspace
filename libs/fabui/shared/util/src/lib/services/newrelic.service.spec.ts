import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { GeneralHelper } from '../helpers/general-helper';
import { NewRelicService } from './newrelic.service';

describe('NewRelicService', () => {
  let mockSessionToken: SessionToken;
  let mockNewRelic: any;

  beforeEach(() => {
    // Setup mock session token
    mockSessionToken = {
      uuid: 'test-uuid-123',
      email: 'test@example.com',
    } as SessionToken;

    // Setup mock New Relic agent
    mockNewRelic = {
      log: jest.fn(),
    };

    // Spy on GeneralHelper methods
    jest.spyOn(GeneralHelper, 'devConsoleLog').mockImplementation(() => {});
    jest.spyOn(GeneralHelper, 'devConsoleLogError').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
    // Clean up window mock
    delete (window as any).newrelic;
  });

  describe('logEvent', () => {
    it('should log message to console via GeneralHelper', () => {
      // Arrange
      const level = 'info';
      const className = 'TestClass';
      const methodName = 'testMethod';
      const message = 'Test message';
      (window as any).newrelic = mockNewRelic;

      // Act
      NewRelicService.logEvent(mockSessionToken, level, className, methodName, message);

      // Assert
      expect(GeneralHelper.devConsoleLog).toHaveBeenCalledWith(message, undefined);
    });

    it('should log to New Relic with correct log info when newrelic is available', () => {
      // Arrange
      const level = 'info';
      const className = 'TestClass';
      const methodName = 'testMethod';
      const message = 'Test info message';
      (window as any).newrelic = mockNewRelic;

      // Act
      NewRelicService.logEvent(mockSessionToken, level, className, methodName, message);

      // Assert
      expect(mockNewRelic.log).toHaveBeenCalledWith(message, {
        level: 'info',
        customAttributes: {
          tiduuid: 'test-uuid-123',
          email: 'test@example.com',
          className: 'TestClass',
          methodName: 'testMethod',
          errorMessage: undefined,
          errorStack: undefined,
          errorStatus: undefined,
        },
      });
    });

    it('should log error level events to New Relic', () => {
      // Arrange
      const level = 'error';
      const className = 'ErrorClass';
      const methodName = 'errorMethod';
      const message = 'Error occurred';
      const error = new Error('Test error');
      (window as any).newrelic = mockNewRelic;

      // Act
      NewRelicService.logEvent(mockSessionToken, level, className, methodName, message, error);

      // Assert
      expect(mockNewRelic.log).toHaveBeenCalledWith(message, {
        level: 'error',
        customAttributes: {
          tiduuid: 'test-uuid-123',
          email: 'test@example.com',
          className: 'ErrorClass',
          methodName: 'errorMethod',
          errorMessage: 'Test error',
          errorStack: error.stack,
          errorStatus: undefined,
        },
      });
    });

    it('should log warn level events to New Relic', () => {
      // Arrange
      const level = 'warn';
      const className = 'WarnClass';
      const methodName = 'warnMethod';
      const message = 'Warning message';
      (window as any).newrelic = mockNewRelic;

      // Act
      NewRelicService.logEvent(mockSessionToken, level, className, methodName, message);

      // Assert
      expect(mockNewRelic.log).toHaveBeenCalledWith(message, {
        level: 'warn',
        customAttributes: {
          tiduuid: 'test-uuid-123',
          email: 'test@example.com',
          className: 'WarnClass',
          methodName: 'warnMethod',
          errorMessage: undefined,
          errorStack: undefined,
          errorStatus: undefined,
        },
      });
    });

    it('should include error details when error object is provided', () => {
      // Arrange
      const level = 'error';
      const className = 'TestClass';
      const methodName = 'testMethod';
      const message = 'Error with details';
      const error = {
        message: 'Custom error message',
        stack: 'Error stack trace',
        response: {
          status: 500,
        },
      };
      (window as any).newrelic = mockNewRelic;

      // Act
      NewRelicService.logEvent(mockSessionToken, level, className, methodName, message, error);

      // Assert
      expect(mockNewRelic.log).toHaveBeenCalledWith(message, {
        level: 'error',
        customAttributes: {
          tiduuid: 'test-uuid-123',
          email: 'test@example.com',
          className: 'TestClass',
          methodName: 'testMethod',
          errorMessage: 'Custom error message',
          errorStack: 'Error stack trace',
          errorStatus: 500,
        },
      });
    });

    it('should pass error object to GeneralHelper.devConsoleLog', () => {
      // Arrange
      const level = 'error';
      const className = 'TestClass';
      const methodName = 'testMethod';
      const message = 'Test error message';
      const error = new Error('Test error');
      (window as any).newrelic = mockNewRelic;

      // Act
      NewRelicService.logEvent(mockSessionToken, level, className, methodName, message, error);

      // Assert
      expect(GeneralHelper.devConsoleLog).toHaveBeenCalledWith(message, error);
    });

    it('should log error via GeneralHelper when New Relic is not available', () => {
      // Arrange
      const level = 'info';
      const className = 'TestClass';
      const methodName = 'testMethod';
      const message = 'Test message';
      // Don't set window.newrelic

      // Act
      NewRelicService.logEvent(mockSessionToken, level, className, methodName, message);

      // Assert
      expect(GeneralHelper.devConsoleLogError).toHaveBeenCalledWith('New Relic agent not found');
    });

    it('should not call newrelic.log when New Relic is not available', () => {
      // Arrange
      const level = 'info';
      const className = 'TestClass';
      const methodName = 'testMethod';
      const message = 'Test message';
      // Don't set window.newrelic

      // Act
      NewRelicService.logEvent(mockSessionToken, level, className, methodName, message);

      // Assert
      expect(mockNewRelic.log).not.toHaveBeenCalled();
    });

    it('should handle null or undefined error gracefully', () => {
      // Arrange
      const level = 'info';
      const className = 'TestClass';
      const methodName = 'testMethod';
      const message = 'Test message';
      (window as any).newrelic = mockNewRelic;

      // Act
      NewRelicService.logEvent(mockSessionToken, level, className, methodName, message, null);

      // Assert
      expect(mockNewRelic.log).toHaveBeenCalledWith(message, {
        level: 'info',
        customAttributes: {
          tiduuid: 'test-uuid-123',
          email: 'test@example.com',
          className: 'TestClass',
          methodName: 'testMethod',
          errorMessage: undefined,
          errorStack: undefined,
          errorStatus: undefined,
        },
      });
    });

    it('should handle error without response property', () => {
      // Arrange
      const level = 'error';
      const className = 'TestClass';
      const methodName = 'testMethod';
      const message = 'Error without response';
      const error = {
        message: 'Simple error',
        stack: 'Stack trace',
      };
      (window as any).newrelic = mockNewRelic;

      // Act
      NewRelicService.logEvent(mockSessionToken, level, className, methodName, message, error);

      // Assert
      expect(mockNewRelic.log).toHaveBeenCalledWith(message, {
        level: 'error',
        customAttributes: {
          tiduuid: 'test-uuid-123',
          email: 'test@example.com',
          className: 'TestClass',
          methodName: 'testMethod',
          errorMessage: 'Simple error',
          errorStack: 'Stack trace',
          errorStatus: undefined,
        },
      });
    });

    it('should use session token properties in custom attributes', () => {
      // Arrange
      const customSessionToken: SessionToken = {
        uuid: 'custom-uuid-456',
        email: 'custom@test.com',
      } as SessionToken;
      const level = 'info';
      const className = 'TestClass';
      const methodName = 'testMethod';
      const message = 'Test with custom token';
      (window as any).newrelic = mockNewRelic;

      // Act
      NewRelicService.logEvent(customSessionToken, level, className, methodName, message);

      // Assert
      expect(mockNewRelic.log).toHaveBeenCalledWith(message, {
        level: 'info',
        customAttributes: {
          tiduuid: 'custom-uuid-456',
          email: 'custom@test.com',
          className: 'TestClass',
          methodName: 'testMethod',
          errorMessage: undefined,
          errorStack: undefined,
          errorStatus: undefined,
        },
      });
    });
  });
});
