import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { RequestUtils} from './request-utils';

describe('RequestUtils', () => {
  let spyResults;
  let spyTimeouts;
  let requestUtilsService;

  beforeEach(() => {
    spyResults = {
      window: {
        setTimeout: 1000,
      },
    };

    spyTimeouts = new Map();
    spyTimeouts.flush = function (time){
      if (time) spyTimeouts._now += time;
      spyTimeouts.forEach((spyTimeout, _id) => {
        if (!time || spyTimeout.time <= spyTimeouts._now) {
          spyTimeout.func();
          spyTimeouts.delete(_id);
        }
      });
    };
    spyTimeouts._now = 0;

    // @ts-ignore
    spyOn(window, 'setTimeout').and.callFake((func, ms) => {
      const id = ++spyResults.window.setTimeout;
      spyTimeouts.set(id, {func, time: spyTimeouts._now + ms});
      return id;
    });
    TestBed.configureTestingModule({
      providers: [RequestUtils]
    });

    requestUtilsService = TestBed.inject(RequestUtils);
  });

  describe('honorInProgress()', () => {
    it('should launch another only if called after in progress resolves',
        fakeAsync(() => {
          const deferred1 = defer<any>();


          const func1 = createSpy(() => deferred1.promise);
          const func2 = createSpy(() => Promise.resolve());
          const func3 = createSpy(() => Promise.resolve());


          const result1 = requestUtilsService.honorInProgress('test-tag', func1);
          const result2 = requestUtilsService.honorInProgress('test-tag', func2);

          expect(func1).toHaveBeenCalled();
          expect(func2).not.toHaveBeenCalled();

          tick(300);
          expect(func2).not.toHaveBeenCalled();

          deferred1.resolve({});
          tick(300);
          expect(func2).not.toHaveBeenCalled();

          const result3 = requestUtilsService.honorInProgress('test-tag', func3);

          expect(result1).toBe(result2);
          expect(result2).not.toBe(result3);
        }));

      it('should ignore multiple funcs while one is in progress', fakeAsync(() => {
        const func1 = createSpy(() => Promise.resolve());
        const func2 = createSpy(() => Promise.resolve());
        const func3 = createSpy(() => Promise.resolve());
        const func4 = createSpy(() => Promise.resolve());

        const result1 = requestUtilsService.honorInProgress('test-tag', func1);
        const result2 = requestUtilsService.honorInProgress('test-tag', func2);
        const result3 = requestUtilsService.honorInProgress('test-tag', func3);
        const result4 = requestUtilsService.honorInProgress('test-tag', func4);

        expect(func1).toHaveBeenCalled();

        tick(300);
        expect(func2).not.toHaveBeenCalled();
        expect(func3).not.toHaveBeenCalled();
        expect(func4).not.toHaveBeenCalled();

        expect(result1).toBe(result2);
        expect(result2).toBe(result3);
        expect(result3).toBe(result4);
      }));

      it('should launch multiple if given different tags', function  () {
        const func1 = createSpy(() => Promise.resolve());
        const func2 = createSpy(() => Promise.resolve());

        const result1 = requestUtilsService.honorInProgress('test-tag1', func1);
        const result2 = requestUtilsService.honorInProgress('test-tag2', func2);

        expect(func1).toHaveBeenCalled();
        expect(func2).toHaveBeenCalled();

        expect(result1).not.toBe(result2);
      });
  });
});


function createSpy(fake: any){
  return jasmine.createSpy().and.callFake(fake);
}

function defer<T>(){
  let resolve: (value: T | PromiseLike<T>) => void;
  let reject: (reason?: any) => void;
  const promise = new Promise<T>((_resolve, _reject) => {
    resolve = _resolve;
    reject = _reject;
  });
  return {resolve, reject, promise};
}