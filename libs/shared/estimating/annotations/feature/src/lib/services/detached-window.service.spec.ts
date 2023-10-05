import { TestBed } from '@angular/core/testing';
import { DetachedWindowService } from './detached-window.service';

describe('DetachedWindowService', () => {
  let detachedWindowService: DetachedWindowService;
  beforeEach(() => {
    detachedWindowService = TestBed.inject(DetachedWindowService);
  });

  describe('isThisWindowDetached', () => {
    [
      { stateOptions: undefined, expected: false },
      { stateOptions: {}, expected: false },
      { stateOptions: { isDetached: false }, expected: false },
      { stateOptions: { isDetached: true }, expected: true },
    ].forEach((testCase) => {
      it(`should return ${testCase.expected} when stateOptions is ${JSON.stringify(testCase.stateOptions)}`, () => {
        window['stateOptions'] = testCase.stateOptions;
        expect(detachedWindowService.isThisWindowDetached()).toEqual(testCase.expected);
      });
    });
  });

  describe('isPrimaryDrawingWindowDetached', () => {
    [
      { stateOptions: undefined, expected: false },
      { stateOptions: {}, expected: false },
      { stateOptions: { isPrimaryDrawingDetached: false }, expected: false },
      { stateOptions: { isPrimaryDrawingDetached: true }, expected: true },
    ].forEach((testCase) => {
      it(`should return ${testCase.expected} when stateOptions is ${JSON.stringify(testCase.stateOptions)}`, () => {
        window['stateOptions'] = testCase.stateOptions;

        expect(detachedWindowService.isPrimaryDrawingWindowDetached()).toEqual(testCase.expected);
      });
    });
  });
});
