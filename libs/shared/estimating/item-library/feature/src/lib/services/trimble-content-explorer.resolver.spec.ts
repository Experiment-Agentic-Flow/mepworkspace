import { EMPTY, Observable, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import {
  TrimbleContentExplorerActions,
  TrimbleContentExplorerFacade,
} from '@hcworkspace/shared/estimating/item-library/data-access';
import { MockService } from 'ng-mocks';
import { cold, hot } from 'jasmine-marbles';
import { TrimbleContentExplorerResolver } from './trimble-content-explorer.resolver';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';

describe('TrimbleContentExplorerResolver', () => {
  let resolver: TrimbleContentExplorerResolver;
  let actions$: Observable<any> = <any>{};
  let trimbleContentExplorerFacade: TrimbleContentExplorerFacade;
  let licenseApi: LicenseApi;

  beforeEach(() => {
    trimbleContentExplorerFacade = MockService(TrimbleContentExplorerFacade);
    trimbleContentExplorerFacade.listId$ = of(null);
    licenseApi = MockService(LicenseApi);
    licenseApi.getFeatureFlagStatus = () => of(false);

    TestBed.configureTestingModule({
      providers: [
        TrimbleContentExplorerResolver,
        { provide: TrimbleContentExplorerFacade, useValue: trimbleContentExplorerFacade },
        { provide: LicenseApi, useValue: licenseApi },
        provideMockActions(() => actions$),
      ],
    });
    resolver = TestBed.inject(TrimbleContentExplorerResolver);
  });

  it('should be created', () => {
    expect(resolver).toBeTruthy();
  });

  it('should return true if the user has no featureTopazUserPricing', () => {
    licenseApi.getFeatureFlagStatus = () => of(false);

    const expected$ = cold('(a|)', { a: true });

    expect(resolver.resolve()).toBeObservable(expected$);
  });

  it('should return true if the user has featureTopazUserPricing and listId is already loaded', () => {
    trimbleContentExplorerFacade.listId$ = of('id');
    licenseApi.getFeatureFlagStatus = () => of(true);

    const expected$ = cold('(a|)', { a: true });

    expect(resolver.resolve()).toBeObservable(expected$);
  });

  [
    { trimbleContentExplorerAction: TrimbleContentExplorerActions.loadListSuccess, action: 'loaded' },
    { trimbleContentExplorerAction: TrimbleContentExplorerActions.createListSuccess, action: 'created' },
  ].forEach((testCase) => {
    it(`should emit true when content list is successfully ${testCase.action}`, () => {
      licenseApi.getFeatureFlagStatus = () => of(true);
      const contactsFacadeSpy = jest.spyOn(trimbleContentExplorerFacade, 'loadList').mockImplementation(() => {});
      actions$ = hot('a', { a: testCase.trimbleContentExplorerAction });

      const expected$ = cold('(b|)', { b: true });

      expect(resolver.resolve()).toBeObservable(expected$);
      expect(contactsFacadeSpy).toHaveBeenCalledTimes(1);
    });
  });

  [
    { trimbleContentExplorerAction: TrimbleContentExplorerActions.loadListFailure, action: 'loading' },
    { trimbleContentExplorerAction: TrimbleContentExplorerActions.createListFailure, action: 'creating' },
  ].forEach((testCase) => {
    it(`should emit an error if there is an error when ${testCase.action} content list`, () => {
      licenseApi.getFeatureFlagStatus = () => of(true);
      const contactsFacadeSpy = jest.spyOn(trimbleContentExplorerFacade, 'loadList').mockImplementation(() => {});
      actions$ = hot('a', { a: testCase.trimbleContentExplorerAction });

      const expected$ = cold('#', null, testCase.trimbleContentExplorerAction);

      expect(resolver.resolve()).toBeObservable(expected$);
      expect(contactsFacadeSpy).toHaveBeenCalledTimes(1);
    });
  });
});
