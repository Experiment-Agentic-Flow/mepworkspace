import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, ResolveFn, RouterStateSnapshot } from '@angular/router';
import { TrimbleContentExplorerResolver } from '@hcworkspace/shared/estimating/item-library/feature';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import {
  TrimbleContentExplorerActions,
  TrimbleContentExplorerFacade,
} from '@hcworkspace/shared/estimating/item-library/data-access';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { cold, hot } from 'jest-marbles';
import { provideMockStore } from '@ngrx/store/testing';

describe('trimbleContentExplorerResolverServiceResolver', () => {
  let actions$: Observable<any>;
  let trimbleContentExplorerFacade: TrimbleContentExplorerFacade;
  let licenseApi: LicenseApi;

  const executeResolver: ResolveFn<boolean> = (...resolverParameters) =>
    TestBed.runInInjectionContext(() => TrimbleContentExplorerResolver(...resolverParameters));

  beforeEach(() => {
    trimbleContentExplorerFacade = MockService(TrimbleContentExplorerFacade, {
      loadList: () => {},
      listId$: of(null),
    });

    licenseApi = MockService(LicenseApi, {
      getFeatureFlagStatus: () => of(false),
    });

    TestBed.configureTestingModule({
      providers: [
        provideMockStore(),
        provideMockActions(() => actions$),
        { provide: TrimbleContentExplorerFacade, useValue: trimbleContentExplorerFacade },
        { provide: LicenseApi, useValue: licenseApi },
      ],
    });
  });

  it('should be created', () => {
    expect(executeResolver).toBeTruthy();
  });

  it('should return true if featureTopazUserPricing is false', () => {
    const expected$ = cold('(a|)', { a: true });

    expect(executeResolver({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)).toBeObservable(expected$);
  });

  it('should return true if listId is already loaded', () => {
    trimbleContentExplorerFacade.listId$ = of('id');
    licenseApi.getFeatureFlagStatus = () => of(true);

    const expected$ = cold('(a|)', { a: true });

    expect(executeResolver({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)).toBeObservable(expected$);
  });

  [
    { trimbleContentExplorerAction: TrimbleContentExplorerActions.loadListSuccess, action: 'loaded' },
    { trimbleContentExplorerAction: TrimbleContentExplorerActions.createListSuccess, action: 'created' },
  ].forEach((testCase) => {
    it(`should emit true when content list is successfully ${testCase.action}`, () => {
      licenseApi.getFeatureFlagStatus = () => of(true);
      const spy = jest.spyOn(trimbleContentExplorerFacade, 'loadList');

      actions$ = hot('a', { a: testCase.trimbleContentExplorerAction });

      const expected$ = cold('(b|)', { b: true });

      expect(executeResolver({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)).toBeObservable(expected$);

      expect(expected$).toSatisfyOnFlush(() => {
        expect(spy).toHaveBeenCalledTimes(1);
      });
    });
  });

  [
    { trimbleContentExplorerAction: TrimbleContentExplorerActions.loadListFailure, action: 'loading' },
    { trimbleContentExplorerAction: TrimbleContentExplorerActions.createListFailure, action: 'creating' },
  ].forEach((testCase) => {
    it(`should emit an error if there is an error when ${testCase.action} content list`, () => {
      licenseApi.getFeatureFlagStatus = () => of(true);
      const spy = jest.spyOn(trimbleContentExplorerFacade, 'loadList');
      actions$ = hot('a', { a: testCase.trimbleContentExplorerAction });

      const expected$ = cold('#', null, testCase.trimbleContentExplorerAction);

      expect(executeResolver({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)).toBeObservable(expected$);

      expect(expected$).toSatisfyOnFlush(() => {
        expect(spy).toHaveBeenCalledTimes(1);
      });
    });
  });
});
