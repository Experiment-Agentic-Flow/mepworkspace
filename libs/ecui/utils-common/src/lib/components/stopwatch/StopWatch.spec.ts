import { StopWatch } from './StopWatch';

describe(StopWatch.name, () => {
  let consoleSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.resetAllMocks();
    jest.restoreAllMocks();
    consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  describe('general', () => {
    it('should create instance and call begin/log/end without errors', () => {
      // COVERAGE_ONLY
      const watch = new StopWatch();
      expect(watch).toBeDefined();

      watch.begin('Mark');
      StopWatch.log('message');
      watch.end();
    });
  });

  describe('begin', () => {
    it('should log a Begin message containing the mark when called', () => {
      const watch = new StopWatch();
      watch.begin('LoadPhase');
      expect(consoleSpy).toHaveBeenCalledTimes(1);
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Begin LoadPhase'));
      const loggedMessage: string = consoleSpy.mock.calls[0][0];
      expect(loggedMessage).toMatch(/^\d{2}:\d{2}:\d{2}:\d{3}: Begin LoadPhase$/);
    });

    it('should include a formatted timestamp in the begin log message when called', () => {
      const watch = new StopWatch();
      watch.begin('Setup');
      expect(consoleSpy).toHaveBeenCalledTimes(1);
      const loggedMessage: string = consoleSpy.mock.calls[0][0];
      expect(loggedMessage).toMatch(/^\d{2}:\d{2}:\d{2}:\d{3}: Begin Setup$/);
    });
  });

  describe('end', () => {
    it('should log an End message containing the mark and time used label when called after begin', () => {
      const watch = new StopWatch();
      watch.begin('LoadPhase');
      consoleSpy.mockClear();
      watch.end();
      expect(consoleSpy).toHaveBeenCalledTimes(1);
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('End LoadPhase'));
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('time used:'));
    });

    it('should log the elapsed time in milliseconds when begin and end are called', () => {
      jest.spyOn(Date, 'now').mockReturnValueOnce(1000).mockReturnValueOnce(1500);
      const watch = new StopWatch();
      watch.begin('Perf');
      consoleSpy.mockClear();
      watch.end();
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('End Perf, time used: 500 ms'));
    });

    it('should include a formatted timestamp in the end log message when called', () => {
      const watch = new StopWatch();
      watch.begin('Task');
      consoleSpy.mockClear();
      watch.end();
      expect(consoleSpy).toHaveBeenCalledTimes(1);
      const loggedMessage: string = consoleSpy.mock.calls[0][0];
      expect(loggedMessage).toMatch(/^\d{2}:\d{2}:\d{2}:\d{3}: End Task, time used: \d+ ms$/);
    });
  });

  describe('StopWatch.log', () => {
    it('should log the message to console when called', () => {
      StopWatch.log('deploy started');
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('deploy started'));
    });

    it('should prefix the message with a formatted timestamp when called', () => {
      StopWatch.log('check');
      const loggedMessage: string = consoleSpy.mock.calls[0][0];
      expect(loggedMessage).toMatch(/^\d{2}:\d{2}:\d{2}:\d{3}: check$/);
    });

    it('should log exactly one line per call when invoked', () => {
      StopWatch.log('single call');
      expect(consoleSpy).toHaveBeenCalledTimes(1);
    });
  });
});
