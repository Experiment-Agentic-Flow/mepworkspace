import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { AlternateItemsFacade } from './alternate-items.facade';
import { Store } from '@ngrx/store';
import { AlternateItemSelected } from '../summary.actions';
import { summaryQuery } from '../summary.selectors';
import { ReplacedItemDetail } from '../../models/replaced-item-detail.model';

describe('AlternateItemsFacade', () => {
  let actions$: ReplaySubject<any>;
  beforeEach(() => {
    jest.resetAllMocks();
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [AlternateItemsFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    jest.resetAllMocks();
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    const subject = TestBed.inject(AlternateItemsFacade);
    expect(subject).toBeTruthy();
  });

  it('should return selected replaced item detail', () => {
    const replacedId = '1';
    const storeMock = TestBed.inject(MockStore);
    storeMock.overrideSelector(summaryQuery.getSelectedReplacedItemDetail, { id: replacedId } as ReplacedItemDetail);
    const subject = TestBed.inject(AlternateItemsFacade);

    const emits = [];
    subject.selectedReplacedItemDetail$.subscribe((selectedReplacedItemDetail) => {
      emits.push(selectedReplacedItemDetail);
    });

    expect(emits[0]).toEqual({ id: replacedId });
  });

  it('categoriesUpdated should dispatch categoriesUpdated action', () => {
    const replacedId = '1';
    const storeMock = TestBed.inject(Store);
    jest.spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(AlternateItemsFacade);

    subject.alternateItemSelected(replacedId);

    expect(storeMock.dispatch).toHaveBeenCalledWith(new AlternateItemSelected(replacedId));
  });
});
