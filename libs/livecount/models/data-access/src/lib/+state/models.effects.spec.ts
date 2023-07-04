import { Observable, of, throwError } from 'rxjs';
import { ModelsEffects } from './models.effects';
import { ModelsService } from '../services/models.service';
import { EffectsModule } from '@ngrx/effects';
import { TestBed } from '@angular/core/testing';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import * as ModelsActions from './models.actions';
import { MockService } from 'ng-mocks';
import { hot, cold, getTestScheduler } from 'jasmine-marbles';

describe(ModelsEffects.name, () => {
  let actions: Observable<any>;
  let effects: ModelsEffects;
  let service: ModelsService;
  beforeEach(() => {
    service = MockService(ModelsService);
    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        ModelsEffects,
        provideMockActions(() => actions),
        { provide: ModelsService, useFactory: () => service },
      ],
    });
    effects = TestBed.inject(ModelsEffects);
  });
  describe('loadModels$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(ModelsService);
      spyOn(serviceStub, 'loadModels').and.returnValue(of([]) as any);
      actions = hot('-a-|', { a: ModelsActions.loadModels({estimateId:"ID"}) });
      expect(effects.loadModels$).toBeObservable(hot('-a-|', { a: ModelsActions.modelsLoaded({ models: [] }) }));
    });
    it('should emit an error action when there has been error retrieving models', () => {
      actions = hot('a', { a: ModelsActions.loadModels({estimateId:'ID'}) });

      const serviceStub = TestBed.inject(ModelsService);
      spyOn(serviceStub, 'loadModels').and.returnValue(throwError('test-error'));

      const subject: ModelsEffects = TestBed.inject(ModelsEffects);

      subject.loadModels$.subscribe((result) => expect(result.type).toEqual(ModelsActions.modelsLoadError.type));
    });
  });
});
