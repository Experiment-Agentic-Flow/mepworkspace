import { StopWatch } from './StopWatch';

describe(StopWatch.name, () => {
  describe('general', () => {
    it('should create instance and call begin/log/end without errors', () => { // COVERAGE_ONLY
      const watch = new StopWatch();
      expect(watch).toBeDefined();

      watch.begin('Mark');
      StopWatch.log('message');
      watch.end();
    });
  });
});