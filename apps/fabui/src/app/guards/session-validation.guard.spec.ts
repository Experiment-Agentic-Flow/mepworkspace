import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { BehaviorSubject, firstValueFrom, isObservable } from 'rxjs';
import {
  FabuiSessionRestoreService,
  RestoredSessionValidationStatus,
} from '../module-services/fabui-session-restore.service';
import { canActivateAfterSessionValidation } from './session-validation.guard';

describe('canActivateAfterSessionValidation', () => {
  let status$: BehaviorSubject<RestoredSessionValidationStatus>;
  let sessionRestoreMock: {
    restoredSessionValidationStatus$: ReturnType<BehaviorSubject<RestoredSessionValidationStatus>['asObservable']>;
    getRestoredSessionValidationStatus: jest.Mock<RestoredSessionValidationStatus, []>;
  };
  let routerMock: { parseUrl: jest.Mock<UrlTree, [string]> };

  beforeEach(() => {
    status$ = new BehaviorSubject<RestoredSessionValidationStatus>('not-required');

    sessionRestoreMock = {
      restoredSessionValidationStatus$: status$.asObservable(),
      getRestoredSessionValidationStatus: jest.fn(() => status$.value),
    };

    routerMock = {
      parseUrl: jest.fn((url: string) => ({ toString: () => url }) as unknown as UrlTree),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: FabuiSessionRestoreService, useValue: sessionRestoreMock },
        { provide: Router, useValue: routerMock },
      ],
    });
  });

  it('should allow activation when validation is not required', () => {
    status$.next('not-required');

    const result = TestBed.runInInjectionContext(() => canActivateAfterSessionValidation({} as any, {} as any));

    expect(result).toBe(true);
  });

  it('should allow activation when validation is already valid', () => {
    status$.next('valid');

    const result = TestBed.runInInjectionContext(() => canActivateAfterSessionValidation({} as any, {} as any));

    expect(result).toBe(true);
  });

  it('should redirect to login when validation is already invalid', () => {
    status$.next('invalid');

    const result = TestBed.runInInjectionContext(() => canActivateAfterSessionValidation({} as any, {} as any));

    expect(routerMock.parseUrl).toHaveBeenCalledWith('login');
    expect(result).toEqual(expect.objectContaining({ toString: expect.any(Function) }));
  });

  it('should wait for pending validation to become valid', async () => {
    status$.next('pending');

    const result = TestBed.runInInjectionContext(() => canActivateAfterSessionValidation({} as any, {} as any));

    if (!isObservable(result)) {
      throw new Error('Expected an observable result for pending status');
    }

    const resultPromise = firstValueFrom(result);
    status$.next('valid');

    await expect(resultPromise).resolves.toBe(true);
  });

  it('should redirect to login when pending validation becomes invalid', async () => {
    status$.next('pending');

    const result = TestBed.runInInjectionContext(() => canActivateAfterSessionValidation({} as any, {} as any));

    if (!isObservable(result)) {
      throw new Error('Expected an observable result for pending status');
    }

    const resultPromise = firstValueFrom(result);
    status$.next('invalid');

    const resolved = await resultPromise;
    expect(routerMock.parseUrl).toHaveBeenCalledWith('login');
    expect(resolved).toEqual(expect.objectContaining({ toString: expect.any(Function) }));
  });
});
