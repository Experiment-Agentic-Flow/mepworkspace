import { Store, MemoizedSelector } from '@ngrx/store';
import { SummaryFacade } from './summary.facade';
import { SummaryState, SUMMARY_FEATURE_KEY } from './summary.reducer';
import { summaryQuery } from './summary.selectors';
import { LoadSummary, UpdatePricedItemDiscountMultiplier, UpdatePricedItemNetPrice, UpdatePricedItemLaborHours } from './summary.actions';
import { of, EMPTY } from 'rxjs';
import { PricedItem } from '../models/priced-item.model';
import { cold } from 'jasmine-marbles';


describe('SummaryFacade', () => {
  let storeStub: Store<SummaryState>;

  beforeEach(() => {

    storeStub = storeStub = <any>{
      select(selector: any) { return EMPTY; },
      dispatch(action: any) { }
    }
  });

  it('loadSummary should dispatch a LoadSummary action', () => {

    const dispatchSpy = spyOn(storeStub, 'dispatch');
    
    const subject = new SummaryFacade(<any>storeStub);

    subject.loadSummary();

    expect(dispatchSpy.calls.first().args[0]).toEqual(new LoadSummary());

  });

  it('pricedItems$ should return the priced items from the store', done => {

    const pricedItems = ['priced item 1', 'priced item 2'];
    const summarySpy = spyOn(summaryQuery, 'getSummaryLoaded');

    spyOn(storeStub, 'select').and.callFake((selector: MemoizedSelector<object, PricedItem[]>) => {
      return of(selector({
        [SUMMARY_FEATURE_KEY]:  {
          summary: { pricedItems },
          summaryLoaded: true
        }
      }));
    });
    
    const subject = new SummaryFacade(<any>storeStub);

    subject.pricedItems$.subscribe(data => {
      expect(data).toEqual(<any>pricedItems);
      expect(summarySpy).toHaveBeenCalled();
      done();
    });
  });

  it('quotedItems$ should return the quoted items from the store', () => {

    const quotedItems = [{ id: 'quoted-item-1' }, { id: 'quoted-item-2'}];

    spyOn(storeStub, 'select').and.callFake((selector: MemoizedSelector<object, PricedItem[]>) => {
      return cold('a', { a: selector({
        [SUMMARY_FEATURE_KEY]:  {
          summary: { quotedItems },
          summaryLoaded: true
        }
      })});
    });
    
    const subject = new SummaryFacade(<any>storeStub);

    expect(subject.quotedItems$).toBeObservable(cold('a', { a: quotedItems }));
  });

  it('summaryLoaded$ should return the value of summaryLoaded from the store', done => {

    const summarySpy = spyOn(summaryQuery, 'getSummaryLoaded').and.callThrough();

    spyOn(storeStub, 'select').and.callFake((selector: MemoizedSelector<object, boolean>) => {
      return of(selector({
        [SUMMARY_FEATURE_KEY]: {
          summary: {},
          summaryLoaded: true
        }
      }));
    });

    const subject = new SummaryFacade(<any>storeStub);

    subject.summaryLoaded$.subscribe(data => {
      expect(data).toEqual(true);
      expect(summarySpy).toHaveBeenCalled();
      done();
    });

  });

  it('updatePricedItemDiscountMultiplier should dispatch an UpdatePricedItemDiscountMultiplier action', () => {

    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
    
    const subject = new SummaryFacade(<any>storeStub);

    subject.updatePricedItemDiscountMultiplier('id', 0.8);
    
    expect(dispatchSpy).toHaveBeenCalledWith(new UpdatePricedItemDiscountMultiplier({ id: 'id', discountMultiplier: 0.8}));
  });

  it('updatePricedItemNetPrice should dispatch an UpdatePricedItemNetPrice action', () => {

    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
    
    const subject = new SummaryFacade(<any>storeStub);

    subject.updatePricedItemNetPrice('id', 10);
    
    expect(dispatchSpy).toHaveBeenCalledWith(new UpdatePricedItemNetPrice({ id: 'id', netPrice: 10}));
  });

  it('updatePricedItemLaborHours should dispatch an UpdatePricedItemLaborHours action', () => {

    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

    const subject = new SummaryFacade(<any>storeStub);

    subject.updatePricedItemLaborHours('id', 5);

    expect(dispatchSpy).toHaveBeenCalledWith(new UpdatePricedItemLaborHours({ id: 'id', laborHours: 5 }));
  });

});
