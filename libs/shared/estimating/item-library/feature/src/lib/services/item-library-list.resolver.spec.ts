import { Observable } from 'rxjs';
import { ItemLibraryListResolver } from './item-library-list.resolver';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import {
  TrimbleContentExplorerActions,
  TrimbleContentExplorerFacade,
} from '@hcworkspace/shared/estimating/item-library/data-access';
import { MockService } from 'ng-mocks';
import { hot } from 'jasmine-marbles';

describe('ItemLibraryListResolver', () => {
  let resolver: ItemLibraryListResolver;
  let actions$: Observable<any> = <any>{};
  let trimbleContentExplorerFacade: TrimbleContentExplorerFacade;

  beforeEach(() => {
    trimbleContentExplorerFacade = MockService(TrimbleContentExplorerFacade);

    TestBed.configureTestingModule({
      providers: [
        ItemLibraryListResolver,
        { provide: TrimbleContentExplorerFacade, useValue: trimbleContentExplorerFacade },
        provideMockActions(() => actions$),
      ],
    });
    resolver = TestBed.inject(ItemLibraryListResolver);
  });

  it('should be created', () => {
    expect(resolver).toBeTruthy();
  });

  [
    { trimbleContentExplorerAction: TrimbleContentExplorerActions.loadListSuccess, action: 'loaded' },
    { trimbleContentExplorerAction: TrimbleContentExplorerActions.createListSuccess, action: 'created' },
  ].forEach((testCase) => {
    it(`should emit true when content list is successfully ${testCase.action}`, () => {
      const contactsFacadeSpy = jest.spyOn(trimbleContentExplorerFacade, 'loadList').mockImplementation(() => {});
      actions$ = hot('a', { a: testCase.trimbleContentExplorerAction });

      const expected$ = hot('(b|)', { b: true });

      expect(resolver.resolve()).toBeObservable(expected$);
      expect(contactsFacadeSpy).toHaveBeenCalledTimes(1);
    });
  });

  [
    { trimbleContentExplorerAction: TrimbleContentExplorerActions.loadListFailure, action: 'loading' },
    { trimbleContentExplorerAction: TrimbleContentExplorerActions.createListFailure, action: 'creating' },
  ].forEach((testCase) => {
    it(`should emit an error if there is an error when ${testCase.action} content list`, () => {
      const contactsFacadeSpy = jest.spyOn(trimbleContentExplorerFacade, 'loadList').mockImplementation(() => {});
      actions$ = hot('a', { a: testCase.trimbleContentExplorerAction });

      const expected$ = hot('#', null, testCase.trimbleContentExplorerAction);

      expect(resolver.resolve()).toBeObservable(expected$);
      expect(contactsFacadeSpy).toHaveBeenCalledTimes(1);
    });
  });
});
