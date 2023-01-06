import { fakeAsync, tick } from '@angular/core/testing';
import { RetryRunner } from './retry-runner';

describe('RetryRunner', () => {
  it('happy', fakeAsync(() => {
    spyOn(console, 'warn');
    spyOn(console, 'error');

    const callback = jasmine.createSpy();
    const runner = new RetryRunner('test label', 3, [100, 200]);

    // attempt #1
    {
      runner.retry(() => {
        callback();
      });
      expect(console.warn).toHaveBeenCalledWith('Will retry "test label" in 100ms (attempt #1).');
      expect(callback).not.toHaveBeenCalled();

      tick(100);
      expect(callback).toHaveBeenCalled();
    }

    callback.calls.reset();
    // attempt #2
    {
      runner.retry(() => {
        callback();
      });
      expect(console.warn).toHaveBeenCalledWith('Will retry "test label" in 200ms (attempt #2).');
      expect(callback).not.toHaveBeenCalled();

      tick(100);
      expect(callback).not.toHaveBeenCalled();

      tick(100); // 200
      expect(callback).toHaveBeenCalled();
    }

    callback.calls.reset();
    // attempt #3
    {
      runner.retry(() => {
        callback();
      });
      expect(console.warn).toHaveBeenCalledWith('Will retry "test label" in 200ms (attempt #3).');
      expect(callback).not.toHaveBeenCalled();

      tick(200);
      expect(callback).toHaveBeenCalled();
    }

    callback.calls.reset();
    // attempt #4 (exceeds max)
    {
      runner.retry(() => {
        callback();
      });
      expect(console.error).toHaveBeenCalledWith('Failed "test label" after 4 retries. Will not try again.');
      expect(callback).not.toHaveBeenCalled();

      tick(200);
      expect(callback).not.toHaveBeenCalled();
    }

    runner.reset();
    callback.calls.reset();
    // attempt #5 after reset (should not exceed max)
    {
      runner.retry(() => {
        callback();
      });
      expect(callback).not.toHaveBeenCalled();

      tick(100);
      expect(callback).toHaveBeenCalled();
    }
  }));
});
