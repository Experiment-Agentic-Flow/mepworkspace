import { FormatDatePipe } from './format-date.pipe';

describe('Pipe', () => {
  it('pipe transform', () => {
    const subject = new FormatDatePipe();
    expect(subject).toBeDefined();
    expect(subject.transform(new Date()).length).toBeTruthy();
  });
});
