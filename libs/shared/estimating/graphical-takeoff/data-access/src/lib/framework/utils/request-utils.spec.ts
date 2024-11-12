import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { RequestUtils } from './request-utils';

describe('RequestUtils', () => {
  let requestUtils: RequestUtils;

  beforeEach(() => {
    jest.spyOn(console, 'warn').mockImplementation();

    TestBed.configureTestingModule({
      providers: [RequestUtils],
    });

    requestUtils = TestBed.inject(RequestUtils);
  });

  describe('honorMostRecent()', function () {
    describe('without delay', function () {
      it('should launch most recent after in progress resolves', fakeAsync(function () {
        const deferred1 = defer<void>();

        const func1 = createSpy(() => deferred1.promise);
        const func2 = createSpy(() => Promise.resolve());

        requestUtils.honorMostRecent('test-tag', func1);
        requestUtils.honorMostRecent('test-tag', func2);

        expect(func1).toHaveBeenCalled();
        expect(func2).not.toHaveBeenCalled();

        tick();
        expect(func2).not.toHaveBeenCalled();

        deferred1.resolve();
        tick();
        expect(func2).toHaveBeenCalled();
      }));

      it('should launch most recent after in progress rejects', fakeAsync(function () {
        const deferred1 = defer();

        const func1 = createSpy(() => deferred1.promise);
        const func2 = createSpy(() => Promise.resolve());

        requestUtils.honorMostRecent('test-tag', func1);
        requestUtils.honorMostRecent('test-tag', func2);

        expect(func1).toHaveBeenCalled();
        expect(func2).not.toHaveBeenCalled();

        tick();
        expect(func2).not.toHaveBeenCalled();

        deferred1.reject();
        tick();
        expect(func2).toHaveBeenCalled();
      }));

      it('should ignore funcs between one in progress and the most recent one', fakeAsync(function () {
        const func1 = createSpy(() => Promise.resolve());
        const func2 = createSpy(() => Promise.resolve());
        const func3 = createSpy(() => Promise.resolve());
        const func4 = createSpy(() => Promise.resolve());

        requestUtils.honorMostRecent('test-tag', func1);
        requestUtils.honorMostRecent('test-tag', func2);
        requestUtils.honorMostRecent('test-tag', func3);
        requestUtils.honorMostRecent('test-tag', func4);

        expect(func1).toHaveBeenCalled();

        tick();
        expect(func2).not.toHaveBeenCalled();
        expect(func3).not.toHaveBeenCalled();
        expect(func4).toHaveBeenCalled();
      }));
    });
  });

  describe('honorInProgress()', () => {
    it('should launch another only if called after in progress resolves', fakeAsync(() => {
      const deferred1 = defer<void>();

      const func1 = createSpy(() => deferred1.promise);
      const func2 = createSpy(() => Promise.resolve());
      const func3 = createSpy(() => Promise.resolve());

      const result1 = requestUtils.honorInProgress('test-tag', func1);
      const result2 = requestUtils.honorInProgress('test-tag', func2);

      expect(func1).toHaveBeenCalled();
      expect(func2).not.toHaveBeenCalled();

      tick(300);
      expect(func2).not.toHaveBeenCalled();

      deferred1.resolve();
      tick(300);
      expect(func2).not.toHaveBeenCalled();

      const result3 = requestUtils.honorInProgress('test-tag', func3);

      expect(result1).toBe(result2);
      expect(result2).not.toBe(result3);
    }));

    it('should launch another only if called after in progress rejects', fakeAsync(() => {
      const deferred1 = defer<void>();

      const func1 = createSpy(() => deferred1.promise);
      const func2 = createSpy(() => Promise.resolve());
      const func3 = createSpy(() => Promise.resolve());

      const result1 = requestUtils.honorInProgress('test-tag', func1);
      const result2 = requestUtils.honorInProgress('test-tag', func2);

      expect(func1).toHaveBeenCalled();
      expect(func2).not.toHaveBeenCalled();

      tick(300);
      expect(func2).not.toHaveBeenCalled();

      deferred1.reject();
      tick(300);
      expect(func2).not.toHaveBeenCalled();

      const result3 = requestUtils.honorInProgress('test-tag', func3);

      expect(result1).toBe(result2);
      expect(result2).not.toBe(result3);
    }));

    it('should ignore multiple funcs while one is in progress', fakeAsync(() => {
      const func1 = createSpy(() => Promise.resolve());
      const func2 = createSpy(() => Promise.resolve());
      const func3 = createSpy(() => Promise.resolve());
      const func4 = createSpy(() => Promise.resolve());

      const result1 = requestUtils.honorInProgress('test-tag', func1);
      const result2 = requestUtils.honorInProgress('test-tag', func2);
      const result3 = requestUtils.honorInProgress('test-tag', func3);
      const result4 = requestUtils.honorInProgress('test-tag', func4);

      expect(func1).toHaveBeenCalled();

      tick(300);
      expect(func2).not.toHaveBeenCalled();
      expect(func3).not.toHaveBeenCalled();
      expect(func4).not.toHaveBeenCalled();

      expect(result1).toBe(result2);
      expect(result2).toBe(result3);
      expect(result3).toBe(result4);
    }));

    it('should launch multiple if given different tags', function () {
      const func1 = createSpy(() => Promise.resolve());
      const func2 = createSpy(() => Promise.resolve());

      const result1 = requestUtils.honorInProgress('test-tag1', func1);
      const result2 = requestUtils.honorInProgress('test-tag2', func2);

      expect(func1).toHaveBeenCalled();
      expect(func2).toHaveBeenCalled();

      expect(result1).not.toBe(result2);
    });
  });

  describe('waitHonorMostRecent()', () => {
    beforeAll(() => {
      jest.useFakeTimers();
    });
    afterAll(() => {
      jest.useRealTimers();
    });
    it('should wait for anything currently in progress', async () => {
      const deferred1 = defer<void>();
      const func1 = createSpy(() => deferred1.promise);

      requestUtils.honorMostRecent('test-tag', func1);

      let waitResolved = false;
      requestUtils.waitHonorMostRecent('test-tag').then(() => {
        waitResolved = true;
      });

      expect(waitResolved).toBe(false);
      deferred1.resolve();
      await jest.runAllTimersAsync();

      expect(waitResolved).toBe(true);
    });
    it('should resolve immediately when a tag is not found', async () => {
      let waitResolved = false;
      requestUtils.waitHonorMostRecent('test-tag').then(() => {
        waitResolved = true;
      });

      expect(waitResolved).toBe(false);
      await jest.runAllTimersAsync();

      expect(waitResolved).toBe(true);
    });
    it('should resolve immediately when a tag is not in progress', async () => {
      const deferred1 = defer<void>();
      const func1 = createSpy(() => deferred1.promise);

      requestUtils.honorMostRecent('test-tag', func1);
      deferred1.resolve();
      await jest.runAllTimersAsync();

      let waitResolved = false;
      requestUtils.waitHonorMostRecent('test-tag').then(() => {
        waitResolved = true;
      });

      expect(waitResolved).toBe(false);
      await jest.runAllTimersAsync();

      expect(waitResolved).toBe(true);
    });
  });
});

function createSpy(fake: any) {
  return jest.fn().mockImplementation(fake);
}

function defer<T>() {
  let resolve: (value: T | PromiseLike<T>) => void;
  let reject: (reason?: any) => void;
  const promise = new Promise<T>((_resolve, _reject) => {
    resolve = _resolve;
    reject = _reject;
  });
  return { resolve, reject, promise };
}
