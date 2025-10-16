import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, ResolveFn, RouterStateSnapshot } from '@angular/router';
import {
  TrimbleContentExplorerActions,
  TrimbleContentExplorerFacade,
} from '@hcworkspace/shared/estimating/content/item-library/data-access';
import { TrimbleContentExplorerResolver } from '@hcworkspace/shared/estimating/content/item-library/feature';

import { signal } from '@angular/core';
import { provideMockActions } from '@ngrx/effects/testing';
import { cold, hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';

describe('trimbleContentExplorerResolverServiceResolver', () => {
  let actions$: Observable<any>;
  let trimbleContentExplorerFacade: TrimbleContentExplorerFacade;

  const executeResolver: ResolveFn<boolean> = (...resolverParameters) =>
    TestBed.runInInjectionContext(() => TrimbleContentExplorerResolver(...resolverParameters));

  beforeEach(() => {
    trimbleContentExplorerFacade = MockService(TrimbleContentExplorerFacade, {
      loadList: () => {},
      listId$: of(null),
    });

    TestBed.configureTestingModule({
      providers: [
        provideMockActions(() => actions$),
        { provide: TrimbleContentExplorerFacade, useValue: trimbleContentExplorerFacade },
      ],
    });
  });

  it('should be created', () => {
    expect(executeResolver).toBeTruthy();
  });

  it('should return true if listId is already loaded', () => {
    trimbleContentExplorerFacade.listId$ = of('id');

    const expected$ = cold('(a|)', { a: true });

    expect(executeResolver({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)).toBeObservable(expected$);
  });

  [
    { trimbleContentExplorerAction: TrimbleContentExplorerActions.loadListSuccess, action: 'loaded' },
    { trimbleContentExplorerAction: TrimbleContentExplorerActions.createListSuccess, action: 'created' },
  ].forEach((testCase) => {
    it(`should emit true when content list is successfully ${testCase.action}`, () => {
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
      const spy = jest.spyOn(trimbleContentExplorerFacade, 'loadList');
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      actions$ = hot('a', { a: testCase.trimbleContentExplorerAction });

      const expected$ = cold('(b|)', { b: false });

      expect(executeResolver({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)).toBeObservable(expected$);

      expect(expected$).toSatisfyOnFlush(() => {
        expect(spy).toHaveBeenCalledTimes(1);
        expect(consoleErrorSpy).toHaveBeenCalledWith('Error:', testCase.trimbleContentExplorerAction);
      });
    });
  });
});
