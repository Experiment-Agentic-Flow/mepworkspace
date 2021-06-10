import { TestBed } from '@angular/core/testing';
import { ToastService } from '@hcworkspace/utils-common';
import { GuardResultFactory, GuardResult } from './guard-result';

describe('GuardResultFactory', () => {
  let guardResultFactory: GuardResultFactory;

  const toastServiceStub: ToastService = <any>{
    warning: jasmine.createSpy('ToastService.warning'),
  };

  beforeEach(() => {
    (toastServiceStub.warning as jasmine.Spy).calls.reset();

    TestBed.configureTestingModule({
      providers: [{ provide: ToastService, useFactory: () => toastServiceStub }],
    });

    guardResultFactory = TestBed.inject(GuardResultFactory);
  });

  it('should create an instance', () => {
    expect(guardResultFactory).toBeTruthy();
  });

  describe('failed()', () => {
    [{ reason: null }, { reason: 'failed reason' }].forEach((scenario) => {
      it(`should have a failed guard result with the reason = '${scenario.reason}'`, () => {
        const result = guardResultFactory.failed(scenario.reason);

        expect(result.passed).toBeFalsy();
        expect(result.reason).toBe(scenario.reason);
      });
    });
  });

  describe('success()', () => {
    it('should have a passed guard result', () => {
      const result = guardResultFactory.success();

      expect(result.passed).toBeTruthy();
      expect(result.reason).toBe(null);
    });
  });

  describe('result()', () => {
    it('should have defined a guard result', () => {
      [
        { passed: true, reason: null },
        { passed: false, reason: null },
        { passed: false, reason: 'reason' },
      ].forEach((scenario) => {
        const result = guardResultFactory.result(scenario.passed, scenario.reason);

        expect(result.passed).toBe(scenario.passed);
        expect(result.reason).toBe(scenario.reason);
      });
    });
  });

  describe('GuardResult', () => {
    let guardResult: GuardResult;
    beforeEach(() => {
      guardResult = guardResultFactory.success();
    });

    describe('warn()', () => {
      describe('passed: true', () => {
        it('should not dislay the reason into toaster', () => {
          guardResult.reason = 'reason';

          expect(guardResult.warn()).toBeTruthy();
          expect(toastServiceStub.warning).not.toHaveBeenCalled();
        });
      });

      describe('passed: false', () => {
        ['failed message', null].forEach((reason) => {
          it(`should ${reason ? '' : 'not '} dislay the reason into toaster when it is ${
            reason ? 'defined' : 'undefined'
          }`, () => {
            guardResult.passed = false;
            guardResult.reason = reason;

            expect(guardResult.warn()).toBeFalsy();

            if (reason) {
              expect(toastServiceStub.warning).toHaveBeenCalledWith(reason);
            } else {
              expect(toastServiceStub.warning).not.toHaveBeenCalled();
            }
          });
        });
      });
    });
  });
});
