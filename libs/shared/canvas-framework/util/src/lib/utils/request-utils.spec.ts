// import {TestBed} from '@angular/core/testing';
// import {SvgRenderer} from '../renderers/svg-renderer';
// import {RequestUtils} from './request-utils';
// import createSpy = jasmine.createSpy;
//
// describe('honorInProgress()',  () => {
//
//   it('should launch another only if called after in progress resolves', function  () {
//     const deferred1: Promise<void> = new Promise<void>((resolve, reject) => {});
//
//     const func1 = createSpy(() => deferred1);
//     const func2 = createSpy(() => Promise.resolve());
//     const func3 = createSpy(() => $q.resolve());
//
//     const result1 = RequestUtils.honorInProgress('test-tag', func1);
//     const result2 = RequestUtils.honorInProgress('test-tag', func2);
//
//     expect(func1).toHaveBeenCalled();
//     expect(func2).not.toHaveBeenCalled();
//
//
//     expect(func2).not.toHaveBeenCalled();
//
//     deferred1.resolve();
//
//     expect(func2).not.toHaveBeenCalled();
//
//     const result3 = RequestUtils.honorInProgress('test-tag', func3);
//
//     expect(result1).toBe(result2);
//     expect(result2).not.toBe(result3);
//   });
//
//   it('should launch another only if called after in progress rejects', function  () {
//     const deferred1 = $q.defer();
//
//     const func1 = createSpy(() => deferred1.promise);
//     const func2 = createSpy(() => $q.resolve());
//     const func3 = createSpy(() => $q.resolve());
//
//     const result1 = requestUtils.honorInProgress('test-tag', func1);
//     const result2 = requestUtils.honorInProgress('test-tag', func2);
//
//     expect(func1).toHaveBeenCalled();
//     expect(func2).not.toHaveBeenCalled();
//
//     $rootScope.$apply();
//     expect(func2).not.toHaveBeenCalled();
//
//     deferred1.reject();
//     $rootScope.$apply();
//     expect(func2).not.toHaveBeenCalled();
//
//     const result3 = requestUtils.honorInProgress('test-tag', func3);
//
//     expect(result1).toBe(result2);
//     expect(result2).not.toBe(result3);
//   });
//
//   it('should ignore multiple funcs while one is in progress', function  () {
//     const func1 = createSpy(() => $q.resolve());
//     const func2 = createSpy(() => $q.resolve());
//     const func3 = createSpy(() => $q.resolve());
//     const func4 = createSpy(() => $q.resolve());
//
//     const result1 = requestUtils.honorInProgress('test-tag', func1);
//     const result2 = requestUtils.honorInProgress('test-tag', func2);
//     const result3 = requestUtils.honorInProgress('test-tag', func3);
//     const result4 = requestUtils.honorInProgress('test-tag', func4);
//
//     expect(func1).toHaveBeenCalled();
//
//     $rootScope.$apply();
//     expect(func2).not.toHaveBeenCalled();
//     expect(func3).not.toHaveBeenCalled();
//     expect(func4).not.toHaveBeenCalled();
//
//     expect(result1).toBe(result2);
//     expect(result2).toBe(result3);
//     expect(result3).toBe(result4);
//   });
//
//   it('should launch multiple if given different tags', function  () {
//     const func1 = createSpy(() => $q.resolve());
//     const func2 = createSpy(() => $q.resolve());
//
//     const result1 = requestUtils.honorInProgress('test-tag1', func1);
//     const result2 = requestUtils.honorInProgress('test-tag2', func2);
//
//     expect(func1).toHaveBeenCalled();
//     expect(func2).toHaveBeenCalled();
//
//     expect(result1).not.toBe(result2);
//   });
// });
