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
import { PipingItemsLoaded, LoadPipingItems, UpdatePipingItem } from './summary.actions';

import { of, EMPTY } from 'rxjs';
import { PipingItem } from '../models/piping-item.model';


describe('SummaryFacade', () => {
  let storeStub: Store<SummaryState>;

  beforeEach(() => {

    storeStub = storeStub = <any>{
      select(selector: any) { return EMPTY; },
      dispatch(action: any) { }
    }
  });

  it('loadPipingItems should dispatch a LoadPipingItems action', () => {

    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
    
    const subject = new SummaryFacade(<any>storeStub);

    subject.loadPipingItems();

    expect(dispatchSpy.calls.first().args[0]).toEqual(new LoadPipingItems());

  });

  it('updatePipingItem should dispatch an UpdatePipingItem action', () => {


    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
    
    const subject = new SummaryFacade(<any>storeStub);

    subject.updatePipingItem('id', 'quotedNetPrice', 10);
    
    expect(dispatchSpy.calls.first().args[0]).toEqual(new UpdatePipingItem({id : 'id', property: 'quotedNetPrice', value: 10}));
  });

  it('pipingItems$ should return the piping items from the store', done => {

    const pipingItems = ['piping item 1', 'piping item 2'];
    const summarySpy=spyOn(summaryQuery, 'getPipingItemsLoaded').and.callThrough();
    spyOn(storeStub, 'select').and.callFake((selector: MemoizedSelector<object, PipingItem[]>) => {
      return of(selector({ summary: { pipingItems: pipingItems, pipingItemsLoaded: true } }));
    });
    
    const subject = new SummaryFacade(<any>storeStub);

    subject.pipingItems$.subscribe(data => {
      expect(data).toEqual(<any>pipingItems);
      expect(summarySpy).toHaveBeenCalled();
      done();
    });
  });

  it('pipingItemsLoaded$ should return the value of pipingItemsLoaded from the store', done => {

    const summarySpy=spyOn(summaryQuery, 'getPipingItemsLoaded').and.callThrough();

    spyOn(storeStub, 'select').and.callFake((selector: MemoizedSelector<object, boolean>) => {
      return of(selector({
        summary: { pipingItemsLoaded: true }
      }));
    });

    const subject = new SummaryFacade(<any>storeStub);

    subject.pipingItemsLoaded$.subscribe(data => {
      expect(data).toEqual(true);
      expect(summarySpy).toHaveBeenCalled();
      done();
    });

  });

});
