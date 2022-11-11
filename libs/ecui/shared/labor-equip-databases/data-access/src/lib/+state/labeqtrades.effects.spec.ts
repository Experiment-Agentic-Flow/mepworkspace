import { TestBed, async } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/angular';
import { DataPersistence } from '@nrwl/angular';

import { LabEqTradesEffects } from './labeqtrades.effects';
import {
  LoadLabEqTrades,
  LabEqTradesLoaded,
  LabEqTradesLoadError,
  CreateLabEqTrade,
  LabEqTradeCreated,
  DuplicateLabEqTrade,
  LabEqTradeDuplicated,
  LabEqTradeDuplicateError,
  LabEqTradeHardDelete,
  LabEqTradeHardDeleted,
  LabEqTradeHardDeleteError,
  LabEqTradeUpdate,
  LabEqTradeUpdated,
  LabEqTradeUpdateError,
  LabEqTradeDelete,
  LabEqTradeDeleted,
  LabEqTradeDeleteError,
  RestoreLabEqTrade,
  LabEqTradeRestored,
  LabEqTradeRestoreError,
} from './labeqtrades.actions';
import { HttpClientModule, HttpErrorResponse } from '@angular/common/http';
import { LabEqTradesService } from '../services/labeqtrades.service';
import { LabEqTradeDto } from '../models/dto/labeqtradedto';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { hot, cold } from 'jasmine-marbles';

//TODO: Implementation in progress - Remove skip (x)describe when it has ready
describe(LabEqTradesEffects.name, () => {
  let actions: Observable<any>;
  let effects: LabEqTradesEffects;

  beforeEach(() => {
    const serviceStub: LabEqTradesService = <any>{
      getAllLabEqTrades() { return of([]);},
      add() { return of(); },
      update() { return of(); },
      delete() { return of(); },
      restore() { return of(); },
      hardDeleteLabEqTrade() { return of(); },
      duplicateLabEqTrade() { return of(); },
    };
    TestBed.configureTestingModule({
      imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        LabEqTradesEffects,
        DataPersistence,
        provideMockActions(() => actions),
        { provide: LabEqTradesService, useFactory: () => serviceStub },
      ],
    });
    effects = TestBed.inject(LabEqTradesEffects);
  });

  describe('loadLabEqTrades$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(LabEqTradesService);
      spyOn(serviceStub, 'getAllLabEqTrades').and.returnValue(of([]) as any);
      actions = hot('-a-|', { a: new LoadLabEqTrades("1") });
      expect(effects.loadLabEqTrades$).toBeObservable(hot('-a-|', { a: new LabEqTradesLoaded([]) }));
    });

    it('should emit an error action when there has been error retrieving labeqtrade', () => {
      const serviceStub = TestBed.inject(LabEqTradesService);

      const response = cold('#', null, 'Expected error');
      spyOn(serviceStub, 'getAllLabEqTrades').and.returnValue(response as any);

      actions = hot('-a', { a: new LoadLabEqTrades("1") });
      expect(effects.loadLabEqTrades$).toBeObservable(hot('-a', { a: new LabEqTradesLoadError('Expected error') }));
    });
  });

  describe('createLabEqTrade$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(LabEqTradesService);
      const LabEqTrade = new LabEqTradeDto();
      spyOn(serviceStub, 'add').and.returnValue(of(LabEqTrade) as any);

      actions = hot('-a-|', { a: new CreateLabEqTrade(LabEqTrade) });
      expect(effects.createLabEqTrade$).toBeObservable(hot('-a-|', { a: new LabEqTradeCreated(LabEqTrade) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(LabEqTradesService);
      const LabEqTrade = new LabEqTradeDto();
      const response = cold('#', null, 'Error');
      spyOn(serviceStub, 'add').and.returnValue(response as any);

      actions = hot('-a-|', { a: new CreateLabEqTrade(LabEqTrade) });
      expect(effects.createLabEqTrade$).toBeObservable(hot('-a-|', { a: new LabEqTradesLoadError('Error') }));
    });
  });

  describe('updateLabEqTrade$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(LabEqTradesService);
      const LabEqTrade = new LabEqTradeDto();
      const patch = new JsonPatch();
      spyOn(serviceStub, 'update').and.returnValue(of(LabEqTrade) as any);

      actions = hot('-a-|', { a: new LabEqTradeUpdate(LabEqTrade, patch) });
      expect(effects.updateLabEqTrade$).toBeObservable(hot('-a-|', { a: new LabEqTradeUpdated(LabEqTrade) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(LabEqTradesService);
      const LabEqTrade = new LabEqTradeDto();
      const patch = new JsonPatch();
      const response = cold('#', null, { error: 'Error' } as HttpErrorResponse);
      spyOn(serviceStub, 'update').and.returnValue(response as any);

      actions = hot('-a-|', { a: new LabEqTradeUpdate(LabEqTrade, patch) });
      expect(effects.updateLabEqTrade$).toBeObservable(
        hot('-a-|', { a: new LabEqTradeUpdateError({ id: undefined, error: { error: 'Error' } as HttpErrorResponse }) })
      );
    });
  });

  describe('deleteLabEqTrade$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(LabEqTradesService);
      const id = 'Product-AAA';
      spyOn(serviceStub, 'delete').and.returnValue(of(true) as any);

      actions = hot('-a-|', { a: new LabEqTradeDelete(id) });
      expect(effects.deleteLabEqTrade$).toBeObservable(hot('-a-|', { a: new LabEqTradeDeleted(id) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(LabEqTradesService);
      const id = 'Product-AAA';
      const response = cold('#', null, 'Error');
      spyOn(serviceStub, 'delete').and.returnValue(response as any);

      actions = hot('-a-|', { a: new LabEqTradeDelete(id) });
      expect(effects.deleteLabEqTrade$).toBeObservable(hot('-a-|', { a: new LabEqTradeDeleteError('Error') }));
    });
  });

  describe('hardDeleteLabEqTrade$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(LabEqTradesService);
      const id = 'Product-AAA';
      const LabEqTrade = new LabEqTradeDto();
      LabEqTrade.id = 'Product-AAA';
      spyOn(serviceStub, 'hardDeleteLabEqTrade').and.returnValue(of(LabEqTrade) as any);

      actions = hot('-a-|', { a: new LabEqTradeHardDelete(id) });
      expect(effects.hardDeleteLabEqTrade$).toBeObservable(hot('-a-|', { a: new LabEqTradeHardDeleted(id) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(LabEqTradesService);
      const id = 'Product-AAA';
      const response = cold('#', null, 'Error');
      spyOn(serviceStub, 'hardDeleteLabEqTrade').and.returnValue(response as any);

      actions = hot('-a-|', { a: new LabEqTradeHardDelete(id) });
      expect(effects.hardDeleteLabEqTrade$).toBeObservable(hot('-a-|', { a: new LabEqTradeHardDeleteError('Error') }));
    });
  });

  describe('restoreLabEqTrade$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(LabEqTradesService);
      const id = 'Product-AAA';
      const LabEqTrade = new LabEqTradeDto();
      spyOn(serviceStub, 'restore').and.returnValue(of(LabEqTrade) as any);

      actions = hot('-a-|', { a: new RestoreLabEqTrade(id) });
      expect(effects.restoreLabEqTrade$).toBeObservable(hot('-a-|', { a: new LabEqTradeRestored(LabEqTrade) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(LabEqTradesService);
      const id = 'Product-AAA';
      const response = cold('#', null, 'Error');
      spyOn(serviceStub, 'restore').and.returnValue(response as any);

      actions = hot('-a-|', { a: new RestoreLabEqTrade(id) });
      expect(effects.restoreLabEqTrade$).toBeObservable(hot('-a-|', { a: new LabEqTradeRestoreError('Error') }));
    });
  });

  describe('duplicateLabEqTrade$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(LabEqTradesService);
      const LabEqTrade = new LabEqTradeDto();
      spyOn(serviceStub, 'duplicateLabEqTrade').and.returnValue(of(LabEqTrade) as any);

      actions = hot('-a-|', { a: new DuplicateLabEqTrade('1') });
      expect(effects.duplicateLabEqTrade$).toBeObservable(hot('-a-|', { a: new LabEqTradeDuplicated(LabEqTrade) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(LabEqTradesService);
      const LabEqTrade = new LabEqTradeDto();
      const response = cold('#', null, 'Error');
      spyOn(serviceStub, 'duplicateLabEqTrade').and.returnValue(response as any);

      actions = hot('-a-|', { a: new DuplicateLabEqTrade('1') });
      expect(effects.duplicateLabEqTrade$).toBeObservable(hot('-a-|', { a: new LabEqTradeDuplicateError('Error') }));
    });
  });
});
