import { FormatDatePipe } from './format-date.pipe';

describe('FormatDatePipe', () => {
  describe('transform', () => {
    it('should transform date to formatted string', () => { // COVERAGE_ONLY
      const subject = new FormatDatePipe();
      expect(subject).toBeDefined();
      expect(subject.transform(new Date()).length).toBeTruthy();
    });
  });
});
