import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst, cold } from '@nrwl/nx/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { NxModule } from '@nrwl/nx';
import { DrawingsEffects } from './drawings.effects';
import { DrawingsFacade } from './drawings.facade';
import { drawingsQuery } from './drawings.selectors';
import { LoadDrawings, DrawingsLoaded } from './drawings.actions';
import {
  DrawingsState,
  Drawing,
  initialState,
  drawingsReducer
} from './drawings.reducer';
import { DrawingsService } from '../services/drawings.service';
import { of, interval } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/estimates';
import { store } from '@angular/core/src/render3/instructions';

interface TestSchema {
  drawings: DrawingsState;
}

describe('DrawingsFacade', () => {
  let storeStub: Store<any>;

  beforeEach(() => {
    storeStub= <any>{
      select() { }, 
      dispatch(action: any) { } 
    }

  });

  it('should provide a property that retrieves the loaded flag from state', ()=> {

  });

  it('should provide a property that retrieve a list of drawings from state', ()=> {

  });

  it('should provide a property that retrieves a list of drawings for the selected estimate', ()=> {

  });

  fdescribe('LoadAll', () => {
    it('should dispatch a load drawings action', ()=> {
      spyOn(storeStub, 'select').and.returnValue(of({ id: 1}));
      let dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      let facade = new DrawingsFacade(storeStub)
      
      facade.loadAll();
      
      let args = dispatchSpy.calls.first().args[0];
      expect(args).toEqual(jasmine.any(LoadDrawings));
    });

    it('should dispatch a load drawings action with the expected id', ()=> {
      spyOn(storeStub, 'select').and.returnValue(of({ id: 1}));
      let dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      let facade = new DrawingsFacade(storeStub)
      
      facade.loadAll();
      
      let args = dispatchSpy.calls.first().args[0];
      expect(args['payload']).toEqual(1);
    });

    it('should not dispatch an action when there is no selected estimate', ()=> {
      spyOn(storeStub, 'select').and.returnValue(of());
      let dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      let facade = new DrawingsFacade(storeStub)
      
      facade.loadAll();

      expect(dispatchSpy).not.toHaveBeenCalled();
    });

    // it('should not dispatch an action when the selected estimate has changed?', ()=> {
    //   spyOn(storeStub, 'select').and.returnValue(interval(100));
    //   let dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
    //   let facade = new DrawingsFacade(storeStub)
      
    //   facade.loadAll();
      
    //   let args = dispatchSpy.calls.first().args[0];
    //   expect(args['payload']).toEqual(1);
    // });
  });
});
