import { TwineException } from './twine-exception';

describe('TwineException', () => {
  let originalEnv: string | null;
  let consoleSpy: jest.SpyInstance;
  let alertSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.resetAllMocks();
    originalEnv = TwineException.environment_env;
    consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => undefined);
    alertSpy = jest.spyOn(window, 'alert').mockImplementation(() => undefined);
  });

  afterEach(() => {
    TwineException.environment_env = originalEnv;
  });

  describe('logException', () => {
    it('should return undefined when logging an exception', () => {
      // COVERAGE_ONLY
      expect(TwineException.logException('error')).toBeUndefined();
      expect(TwineException.logException('error', true)).toBeUndefined();
      TwineException.environment_env = 'dev';
      expect(TwineException.logException('error', true)).toBeUndefined();
    });

    it('should log the exception to the console when called', () => {
      TwineException.logException('test error');

      expect(consoleSpy).toHaveBeenCalledWith('TwnEx', 'test error');
    });

    it('should not show alert when showAlert is false by default', () => {
      TwineException.environment_env = 'dev';

      TwineException.logException('test error');

      expect(alertSpy).not.toHaveBeenCalled();
    });

    it('should not show alert when showAlert is true but environment is not dev', () => {
      TwineException.environment_env = 'prod';

      TwineException.logException('test error', true);

      expect(alertSpy).not.toHaveBeenCalled();
    });

    it('should show alert when showAlert is true and environment is dev', () => {
      TwineException.environment_env = 'dev';

      TwineException.logException('test error', true);

      expect(alertSpy).toHaveBeenCalledWith('TwineException:\r\n"test error"');
    });

    it('should still log to console even when showAlert is true and environment is dev', () => {
      TwineException.environment_env = 'dev';

      TwineException.logException('test error', true);

      expect(consoleSpy).toHaveBeenCalledWith('TwnEx', 'test error');
    });
  });
});
