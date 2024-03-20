import { TestBed } from '@angular/core/testing';
import { hot } from 'jasmine-marbles';
import { provideMockActions } from '@ngrx/effects/testing';
import { CompanyWbsTagsResolver } from './company-wbs-tags.resolver';
import { EMPTY, Observable, of } from 'rxjs';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';

describe('CompanyWbsTagsResolver', () => {
  let actions$: Observable<any> = <any>{};
  beforeEach(() => {
    const wbsFacade: WbsFacade = <any>{
      selectedCategory$: EMPTY,
      loadTagsForCategory() {},
    };

    TestBed.configureTestingModule({
      providers: [
        CompanyWbsTagsResolver,
        { provide: WbsFacade, useFactory: () => wbsFacade },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should load tags for the selectedCategory', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const selectedCategory = <any>{ forestId: 'customerForest', id: 'treeId' };
    wbsFacade.selectedCategory$ = of(selectedCategory);
    const spyOnLoadTags = spyOn(wbsFacade, 'loadTagsForCategory');

    const service = TestBed.inject(CompanyWbsTagsResolver);

    service.resolve(<any>{}, <any>{});

    const expectedCategoryInfo = {
      treeId: selectedCategory.id,
      forestId: selectedCategory.forestId,
      deletedTags: false,
    };
    expect(spyOnLoadTags).toHaveBeenCalledOnceWith(expectedCategoryInfo);
  });

  it('should emit true when the tags are loaded successfuly', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const selectedCategory = <any>{ forestId: 'customerForest', id: 'treeId' };
    wbsFacade.selectedCategory$ = of(selectedCategory);
    const spyOnLoadTags = spyOn(wbsFacade, 'loadTagsForCategory').and.callFake(() => {});

    actions$ = hot('-a', { a: WbsActions.loadTagsForCategorySuccess });

    const service = TestBed.inject(CompanyWbsTagsResolver);

    const expected$ = hot('-(b|)', { b: true });

    expect(service.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(spyOnLoadTags).toHaveBeenCalledTimes(1);
  });

  it('should emit an error if there is an error when loading the tags', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const selectedCategory = <any>{ forestId: 'customerForest', id: 'treeId' };
    wbsFacade.selectedCategory$ = of(selectedCategory);
    const spyOnLoadTags = spyOn(wbsFacade, 'loadTagsForCategory').and.callFake(() => {});

    actions$ = hot('a', { a: WbsActions.loadTagsForCategoryError });

    const service = TestBed.inject(CompanyWbsTagsResolver);

    const expected$ = hot('#', null, WbsActions.loadTagsForCategoryError);

    expect(service.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(spyOnLoadTags).toHaveBeenCalledTimes(1);
  });
});
