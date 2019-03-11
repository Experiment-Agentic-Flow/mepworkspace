import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/nx/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store, MemoizedSelector } from '@ngrx/store';

import { NxModule } from '@nrwl/nx';

import { SummaryEffects } from './summary.effects';
import { SummaryFacade } from './summary.facade';
import { SummaryState, initialState, summaryReducer } from './summary.reducer';
import { summaryQuery } from './summary.selectors';
import { PricedItemsLoaded, LoadPricedItems, UpdatePricedItemDiscountMultiplier, UpdatePricedItemNetPrice } from './summary.actions';

import { of, EMPTY } from 'rxjs';
import { PricedItem } from '../models/priced-item.model';


describe('SummaryFacade', () => {
  let storeStub: Store<SummaryState>;

  beforeEach(() => {

    storeStub = storeStub = <any>{
      select(selector: any) { return EMPTY; },
      dispatch(action: any) { }
    }
  });

  it('loadPricedItems should dispatch a LoadPricedItems action', () => {

    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
    
    const subject = new SummaryFacade(<any>storeStub);

    subject.loadPricedItems();

    expect(dispatchSpy.calls.first().args[0]).toEqual(new LoadPricedItems());

  });


  it('pricedItems$ should return the priced items from the store', done => {

    const pricedItems = ['priced item 1', 'priced item 2'];
    const summarySpy=spyOn(summaryQuery, 'getPricedItemsLoaded').and.callThrough();
    spyOn(storeStub, 'select').and.callFake((selector: MemoizedSelector<object, PricedItem[]>) => {
      return of(selector({ summary: { pricedItems: pricedItems, pricedItemsLoaded: true } }));
    });
    
    const subject = new SummaryFacade(<any>storeStub);

    subject.pricedItems$.subscribe(data => {
      expect(data).toEqual(<any>pricedItems);
      expect(summarySpy).toHaveBeenCalled();
      done();
    });
  });

  it('pricedItemsLoaded$ should return the value of pricedItemsLoaded from the store', done => {

    const summarySpy=spyOn(summaryQuery, 'getPricedItemsLoaded').and.callThrough();

    spyOn(storeStub, 'select').and.callFake((selector: MemoizedSelector<object, boolean>) => {
      return of(selector({
        summary: { pricedItemsLoaded: true }
      }));
    });

    const subject = new SummaryFacade(<any>storeStub);

    subject.pricedItemsLoaded$.subscribe(data => {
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
});
