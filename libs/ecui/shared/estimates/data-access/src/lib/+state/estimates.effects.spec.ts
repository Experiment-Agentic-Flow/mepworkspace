import { TestBed, async } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';

import { EstimatesEffects } from './estimates.effects';
import {
  LoadEstimates,
  EstimatesLoaded,
  EstimatesLoadError,
  SelectEstimate,
  EstimateSelected,
  SelectEstimateError,
  CreateEstimate,
  CreateEstimateError,
  EstimateCreated,
  UpdateEstimate,
  EstimateUpdated,
  UpdateEstimateError,
  DeleteEstimate,
  EstimateDeleted,
  DeleteEstimateError,
} from './estimates.actions';
import { EstimateService } from '../services/estimate.service';
import { MEPEstimateDto, CreateMEPEstimateDto } from '../models/dto/estimate';
import { hot, cold } from 'jasmine-marbles';

describe('EstimatesEffects', () => {
  let actions: Observable<any>;
  let effects: EstimatesEffects;
  const serviceStub: EstimateService = <any>{
    get() {},
    getById() {},
    add() {},
    update() {},
    delete() {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        EstimatesEffects,
        DataPersistence,
        provideMockActions(() => actions),
        { provide: EstimateService, useFactory: () => serviceStub },
      ],
    });

    effects = TestBed.inject(EstimatesEffects);
  });

  describe('loadEstimates$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(EstimateService);
      spyOn(serviceStub, 'get').and.returnValue(of([]) as any);
      actions = hot('-a-|', { a: new LoadEstimates() });
      expect(effects.loadEstimates$).toBeObservable(hot('-a-|', { a: new EstimatesLoaded([]) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(EstimateService);
      const response = cold('#', null, { error: 'Error' });
      spyOn(serviceStub, 'get').and.returnValue(response as any);

      actions = hot('-a-|', { a: new LoadEstimates() });
      expect(effects.loadEstimates$).toBeObservable(hot('-a-|', { a: new EstimatesLoadError({ error: 'Error' }) }));
    });
  });

  describe('selectEstimate$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(EstimateService);
      const data = new MEPEstimateDto();
      spyOn(serviceStub, 'getById').and.callFake((id) => {
        if (id === '1') {
          return of(data) as any;
        }
      });
      actions = hot('-a-|', { a: new SelectEstimate('1') });
      expect(effects.selectEstimate$).toBeObservable(hot('-a-|', { a: new EstimateSelected(data) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(EstimateService);
      const response = cold('#', null, { error: 'Error' });
      spyOn(serviceStub, 'getById').and.returnValue(response as any);

      actions = hot('-a-|', { a: new SelectEstimate('1') });
      expect(effects.selectEstimate$).toBeObservable(hot('-a-|', { a: new SelectEstimateError({ error: 'Error' }) }));
    });
  });

  describe('createEstimate$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(EstimateService);
      const input = new CreateMEPEstimateDto('estimatorName', 'name');
      input.initPayload(1000, 'unitId');
      const data = new MEPEstimateDto();
      spyOn(serviceStub, 'add').and.callFake((createMEPEstimateDto) => {
        if (createMEPEstimateDto === input) {
          return of(data as any);
        }
      });
      actions = hot('-a-|', { a: new CreateEstimate(input) });
      expect(effects.createEstimate$).toBeObservable(hot('-a-|', { a: new EstimateCreated(data) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(EstimateService);
      const response = cold('#', null, { error: 'Error' });
      spyOn(serviceStub, 'add').and.returnValue(response as any);

      const dto = new CreateMEPEstimateDto('', '');
      dto.initPayload(0, '');
      actions = hot('-a-|', { a: new CreateEstimate(dto) });
      expect(effects.createEstimate$).toBeObservable(hot('-a-|', { a: new CreateEstimateError({ error: 'Error' }) }));
    });
  });

  describe('updateEstimate$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(EstimateService);
      const data = new MEPEstimateDto();
      data.id = '1';
      spyOn(serviceStub, 'update').and.callFake((estimateDto) => {
        if (estimateDto.id === '1') {
          return of(data as any);
        }
      });
      actions = hot('-a-|', { a: new UpdateEstimate(data) });
      expect(effects.updateEstimate$).toBeObservable(hot('-a-|', { a: new EstimateUpdated(data) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(EstimateService);
      const response = cold('#', null, { error: 'Error' });
      spyOn(serviceStub, 'update').and.returnValue(response as any);

      actions = hot('-a-|', { a: new UpdateEstimate(new MEPEstimateDto()) });
      expect(effects.updateEstimate$).toBeObservable(hot('-a-|', { a: new UpdateEstimateError({ error: 'Error' }) }));
    });
  });

  describe('deleteEstimate$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(EstimateService);
      spyOn(serviceStub, 'delete').and.returnValue(of(true) as any);
      actions = hot('-a-|', { a: new DeleteEstimate('2') });
      expect(effects.deleteEstimate$).toBeObservable(hot('-a-|', { a: new EstimateDeleted('2') }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(EstimateService);
      const response = cold('#', null, { error: 'Error' });
      spyOn(serviceStub, 'delete').and.returnValue(response as any);

      actions = hot('-a-|', { a: new DeleteEstimate('2') });
      expect(effects.deleteEstimate$).toBeObservable(hot('-a-|', { a: new DeleteEstimateError({ error: 'Error' }) }));
    });
  });
});
