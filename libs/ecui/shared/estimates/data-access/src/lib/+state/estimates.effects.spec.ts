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
    jest.clearAllMocks();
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
    it('should dispatch EstimatesLoaded with service data when LoadEstimates action is dispatched', () => {
      const service = TestBed.inject(EstimateService);
      const estimates = [new MEPEstimateDto(), new MEPEstimateDto()];
      jest.spyOn(service, 'get').mockReturnValue(of(estimates) as any);
      actions = hot('-a-|', { a: new LoadEstimates() });
      expect(effects.loadEstimates$).toBeObservable(hot('-a-|', { a: new EstimatesLoaded(estimates) }));
      expect(service.get).toHaveBeenCalledTimes(1);
    });

    it('should dispatch EstimatesLoadError when the service throws an error', () => {
      const service = TestBed.inject(EstimateService);
      const response = cold('#', null, { error: 'Error' });
      jest.spyOn(service, 'get').mockReturnValue(response as any);

      actions = hot('-a-|', { a: new LoadEstimates() });
      expect(effects.loadEstimates$).toBeObservable(hot('-a-|', { a: new EstimatesLoadError({ error: 'Error' }) }));
      expect(service.get).toHaveBeenCalledTimes(1);
    });
  });

  describe('selectEstimate$', () => {
    it('should dispatch EstimateSelected with fetched data when SelectEstimate action is dispatched', () => {
      const service = TestBed.inject(EstimateService);
      const data = new MEPEstimateDto();
      jest.spyOn(service, 'getById').mockReturnValue(of(data) as any);
      actions = hot('-a-|', { a: new SelectEstimate('1') });
      expect(effects.selectEstimate$).toBeObservable(hot('-a-|', { a: new EstimateSelected(data) }));
      expect(service.getById).toHaveBeenCalledWith('1');
    });

    it('should dispatch SelectEstimateError when the service throws an error', () => {
      const service = TestBed.inject(EstimateService);
      const response = cold('#', null, { error: 'Error' });
      jest.spyOn(service, 'getById').mockReturnValue(response as any);

      actions = hot('-a-|', { a: new SelectEstimate('1') });
      expect(effects.selectEstimate$).toBeObservable(hot('-a-|', { a: new SelectEstimateError({ error: 'Error' }) }));
      expect(service.getById).toHaveBeenCalledWith('1');
    });
  });

  describe('createEstimate$', () => {
    it('should dispatch EstimateCreated with service response when CreateEstimate action is dispatched', () => {
      const service = TestBed.inject(EstimateService);
      const input = new CreateMEPEstimateDto('estimatorName', 'name');
      input.initPayload(1000, 'sqft');
      const data = new MEPEstimateDto();
      jest.spyOn(service, 'add').mockReturnValue(of(data) as any);
      actions = hot('-a-|', { a: new CreateEstimate(input) });
      expect(effects.createEstimate$).toBeObservable(hot('-a-|', { a: new EstimateCreated(data) }));
      expect(service.add).toHaveBeenCalledWith(input);
    });

    it('should dispatch CreateEstimateError when the service throws an error', () => {
      const service = TestBed.inject(EstimateService);
      const response = cold('#', null, { error: 'Error' });
      jest.spyOn(service, 'add').mockReturnValue(response as any);

      const dto = new CreateMEPEstimateDto('', '');
      dto.initPayload(0, '');
      actions = hot('-a-|', { a: new CreateEstimate(dto) });
      expect(effects.createEstimate$).toBeObservable(hot('-a-|', { a: new CreateEstimateError({ error: 'Error' }) }));
      expect(service.add).toHaveBeenCalledWith(dto);
    });
  });

  describe('updateEstimate$', () => {
    it('should dispatch EstimateUpdated with service response when UpdateEstimate action is dispatched', () => {
      const service = TestBed.inject(EstimateService);
      const data = new MEPEstimateDto();
      data.id = '1';
      jest.spyOn(service, 'update').mockReturnValue(of(data) as any);
      actions = hot('-a-|', { a: new UpdateEstimate(data) });
      expect(effects.updateEstimate$).toBeObservable(hot('-a-|', { a: new EstimateUpdated(data) }));
      expect(service.update).toHaveBeenCalledWith(data);
    });

    it('should dispatch UpdateEstimateError when the service throws an error', () => {
      const service = TestBed.inject(EstimateService);
      const response = cold('#', null, { error: 'Error' });
      jest.spyOn(service, 'update').mockReturnValue(response as any);

      const dto = new MEPEstimateDto();
      actions = hot('-a-|', { a: new UpdateEstimate(dto) });
      expect(effects.updateEstimate$).toBeObservable(hot('-a-|', { a: new UpdateEstimateError({ error: 'Error' }) }));
      expect(service.update).toHaveBeenCalledWith(dto);
    });
  });

  describe('deleteEstimate$', () => {
    it('should dispatch EstimateDeleted with the estimate id when DeleteEstimate action is dispatched', () => {
      const service = TestBed.inject(EstimateService);
      jest.spyOn(service, 'delete').mockReturnValue(of(true) as any);
      actions = hot('-a-|', { a: new DeleteEstimate('2') });
      expect(effects.deleteEstimate$).toBeObservable(hot('-a-|', { a: new EstimateDeleted('2') }));
      expect(service.delete).toHaveBeenCalledWith('2');
    });

    it('should dispatch DeleteEstimateError when the service throws an error', () => {
      const service = TestBed.inject(EstimateService);
      const response = cold('#', null, { error: 'Error' });
      jest.spyOn(service, 'delete').mockReturnValue(response as any);

      actions = hot('-a-|', { a: new DeleteEstimate('2') });
      expect(effects.deleteEstimate$).toBeObservable(hot('-a-|', { a: new DeleteEstimateError({ error: 'Error' }) }));
      expect(service.delete).toHaveBeenCalledWith('2');
    });
  });
});
