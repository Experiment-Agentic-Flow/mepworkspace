import { TestBed } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { StoreModule } from '@ngrx/store';

import { cold, hot } from 'jasmine-marbles';
import { MEPEstimateDto } from '../models/dto/mep-estimate-dto';
import { CreateMEPEstimateDto } from '../models/dto/create-mep-estimate-dto';
import { EstimateService } from '../services/estimate.service';
import {
  CreateEstimate,
  CreateEstimateError,
  DeleteEstimate,
  DeleteEstimateError,
  EstimateCreated,
  EstimateDeleted,
  EstimateSelected,
  EstimateUpdated,
  EstimatesLoadError,
  EstimatesLoaded,
  LoadEstimates,
  SelectEstimate,
  SelectEstimateError,
  UpdateEstimate,
  UpdateEstimateError,
} from './estimates.actions';
import { EstimatesEffects } from './estimates.effects';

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
      imports: [StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        EstimatesEffects,
        provideMockActions(() => actions),
        { provide: EstimateService, useFactory: () => serviceStub },
      ],
    });

    effects = TestBed.inject(EstimatesEffects);
  });

  describe('loadEstimates$', () => {
    it('should return loaded estimates when the service succeeds', () => {
      const serviceStub = TestBed.inject(EstimateService);
      spyOn(serviceStub, 'get').and.returnValue(of([]) as any);
      actions = hot('-a-|', { a: new LoadEstimates() });
      expect(effects.loadEstimates$).toBeObservable(hot('-a-|', { a: new EstimatesLoaded([]) }));
    });

    it('should return an error action when the service fails', () => {
      const serviceStub = TestBed.inject(EstimateService);
      const response = cold('#', null, { error: 'Error' });
      spyOn(serviceStub, 'get').and.returnValue(response as any);

      actions = hot('-a-|', { a: new LoadEstimates() });
      expect(effects.loadEstimates$).toBeObservable(hot('-a-|', { a: new EstimatesLoadError({ error: 'Error' }) }));
    });
  });

  describe('selectEstimate$', () => {
    it('should return loaded estimates when the service succeeds', () => {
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

    it('should return an error action when the service fails', () => {
      const serviceStub = TestBed.inject(EstimateService);
      const response = cold('#', null, { error: 'Error' });
      spyOn(serviceStub, 'getById').and.returnValue(response as any);

      actions = hot('-a-|', { a: new SelectEstimate('1') });
      expect(effects.selectEstimate$).toBeObservable(hot('-a-|', { a: new SelectEstimateError({ error: 'Error' }) }));
    });
  });

  describe('createEstimate$', () => {
    it('should return loaded estimates when the service succeeds', () => {
      const serviceStub = TestBed.inject(EstimateService);
      const input = new CreateMEPEstimateDto('estimatorName', 'name');
      input.initPayload(1000, 'sqft');
      const data = new MEPEstimateDto();
      spyOn(serviceStub, 'add').and.callFake((createMEPEstimateDto) => {
        if (createMEPEstimateDto === input) {
          return of(data as any);
        }
      });
      actions = hot('-a-|', { a: new CreateEstimate(input) });
      expect(effects.createEstimate$).toBeObservable(hot('-a-|', { a: new EstimateCreated(data) }));
    });

    it('should return an error action when the service fails', () => {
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
    it('should return loaded estimates when the service succeeds', () => {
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

    it('should return an error action when the service fails', () => {
      const serviceStub = TestBed.inject(EstimateService);
      const response = cold('#', null, { error: 'Error' });
      spyOn(serviceStub, 'update').and.returnValue(response as any);

      actions = hot('-a-|', { a: new UpdateEstimate(new MEPEstimateDto()) });
      expect(effects.updateEstimate$).toBeObservable(hot('-a-|', { a: new UpdateEstimateError({ error: 'Error' }) }));
    });
  });

  describe('deleteEstimate$', () => {
    it('should return loaded estimates when the service succeeds', () => {
      const serviceStub = TestBed.inject(EstimateService);
      spyOn(serviceStub, 'delete').and.returnValue(of(true) as any);
      actions = hot('-a-|', { a: new DeleteEstimate('2') });
      expect(effects.deleteEstimate$).toBeObservable(hot('-a-|', { a: new EstimateDeleted('2') }));
    });

    it('should return an error action when the service fails', () => {
      const serviceStub = TestBed.inject(EstimateService);
      const response = cold('#', null, { error: 'Error' });
      spyOn(serviceStub, 'delete').and.returnValue(response as any);

      actions = hot('-a-|', { a: new DeleteEstimate('2') });
      expect(effects.deleteEstimate$).toBeObservable(hot('-a-|', { a: new DeleteEstimateError({ error: 'Error' }) }));
    });
  });
});
