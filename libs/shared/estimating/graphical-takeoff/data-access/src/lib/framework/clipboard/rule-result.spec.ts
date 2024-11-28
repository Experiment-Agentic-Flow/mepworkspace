import { TestBed } from '@angular/core/testing';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { RuleResultFactory, RuleResult } from './rule-result';

describe('RuleResultFactory', () => {
  let ruleResultFactory: RuleResultFactory;

  const toastServiceStub: ToastService = <any>{
    warning: () => {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: ToastService, useFactory: () => toastServiceStub }],
    });

    ruleResultFactory = TestBed.inject(RuleResultFactory);
  });

  beforeEach(() => {
    jest.spyOn(toastServiceStub, 'warning').mockImplementation(() => {});
  });

  it('should create an instance', () => {
    expect(ruleResultFactory).toBeTruthy();
  });

  describe('failed()', () => {
    [{ reason: null }, { reason: 'failed reason' }].forEach((scenario) => {
      it(`should have a failed rule result with the reason = '${scenario.reason}'`, () => {
        const result = ruleResultFactory.failed(scenario.reason);

        expect(result.passed).toBeFalsy();
        expect(result.reason).toBe(scenario.reason);
      });
    });
  });

  describe('success()', () => {
    it('should have a passed rule result', () => {
      const result = ruleResultFactory.success();

      expect(result.passed).toBeTruthy();
      expect(result.reason).toBe(null);
    });
  });

  describe('result()', () => {
    it('should have defined a rule result', () => {
      [
        { passed: true, reason: null },
        { passed: false, reason: null },
        { passed: false, reason: 'reason' },
      ].forEach((scenario) => {
        const result = ruleResultFactory.result(scenario.passed, scenario.reason);

        expect(result.passed).toBe(scenario.passed);
        expect(result.reason).toBe(scenario.reason);
      });
    });
  });

  describe('RuleResult', () => {
    let ruleResult: RuleResult;

    beforeEach(() => {
      ruleResult = ruleResultFactory.success();
    });

    describe('warn()', () => {
      beforeEach(() => {
        jest.spyOn(toastServiceStub, 'warning').mockClear();
      });
      describe('passed: true', () => {
        it('should not dislay the reason into toaster', () => {
          ruleResult.reason = 'reason';

          expect(ruleResult.warn()).toBeTruthy();
          expect(toastServiceStub.warning).not.toHaveBeenCalled();
        });
      });

      describe('passed: false', () => {
        ['failed message', null].forEach((reason) => {
          it(`should ${reason ? '' : 'not '} dislay the reason into toaster when it is ${
            reason ? 'defined' : 'undefined'
          }`, () => {
            ruleResult.passed = false;
            ruleResult.reason = reason;

            expect(ruleResult.warn()).toBeFalsy();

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
