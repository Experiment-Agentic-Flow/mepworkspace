import { TestBed } from '@angular/core/testing';
import { PrimaryDrawingWindowDetachedService } from './primary-drawing-window-detached.service';

describe('PrimaryDrawingWindowDetachedService', () => {
  let primaryDrawingWindowDetachedService: PrimaryDrawingWindowDetachedService;
  beforeEach(() => {
    primaryDrawingWindowDetachedService = TestBed.inject(PrimaryDrawingWindowDetachedService);
  });

  describe('getIsPrimaryDrawingWindowDetached', () => {
    [
      { stateOptions: undefined, expected: false },
      { stateOptions: {}, expected: false },
      { stateOptions: { isPrimaryDrawingDetached: false }, expected: false },
      { stateOptions: { isPrimaryDrawingDetached: true }, expected: true },
    ].forEach((testCase) => {
      it(`isPrimaryDrawingWindowDetached$ should emit ${testCase.expected} when stateOptions is ${JSON.stringify(
        testCase.stateOptions
      )}`, () => {
        window['stateOptions'] = testCase.stateOptions;

        let detachResult: boolean = !testCase.expected;
        primaryDrawingWindowDetachedService.isPrimaryDrawingWindowDetached$.subscribe((isDetached) => {
          detachResult = isDetached;
        });
        primaryDrawingWindowDetachedService.getIsPrimaryDrawingWindowDetached();

        expect(detachResult).toEqual(testCase.expected);
      });
    });
  });

  describe('setIsPrimaryDrawingWindowDetached', () => {
    [true, false].forEach((testCase) => {
      it(`should emit ${testCase}`, () => {
        let detachResult: boolean = !testCase;
        primaryDrawingWindowDetachedService.isPrimaryDrawingWindowDetached$.subscribe((isDetached) => {
          detachResult = isDetached;
        });
        primaryDrawingWindowDetachedService.setIsPrimaryDrawingWindowDetached(testCase);

        expect(detachResult).toEqual(testCase);
      });
    });
  });
});
